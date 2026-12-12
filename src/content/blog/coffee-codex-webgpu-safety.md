---
title: "Coffee Codex - WebGPU Isolation"
description: "Learning how websites can use the GPU safely"
pubDate: "Dec 12, 2026"
heroImage: "/coffee-codex/webgpu-safety/cover.webp"
heroImageWidth: 2120
heroImageHeight: 1192
---

## Introduction

I'm at Story Coffee in Bellevue, WA, and today I'm learning about the safety of WebGPU. Specifically I'm curious if the flow is different when code runs on a CPU vs a GPU and how that impacts isolation.

<img src="/coffee-codex/webgpu-safety/coffee-1280.webp" srcset="/coffee-codex/webgpu-safety/coffee-640.webp 640w, /coffee-codex/webgpu-safety/coffee-1280.webp 1280w" sizes="(min-width: 768px) 672px, calc(100vw - 3rem)" width="1280" height="1707" alt="Coffee" loading="lazy" decoding="async" />

## Typical flow

Say I open two tabs in Chrome, one for news and one for a photo editor. Chromium can run them in separate renderer processes. Each renderer runs JavaScript in V8 and has its own virtual address space. The OS sets up the mapping from virtual addresses to physical memory and keeps each renderer's private memory separate.

Actually we're in the browser, let's see what it looks like! Here's a mini simulated browser with a News tab and a Photo editor tab.

<webgpu-trace data-mode="cpu">
  <img src="/coffee-codex/webgpu-safety/two-tab-renderers.webp" alt="Two tabs with separate renderers" />
</webgpu-trace>

It is also possible for one tab to have multiple renderer processes (e.g. embedding iframe from another site) and for a renderer process to be shared by multiple tabs (e.g. same site open in multiple tabs). The first case looks something like this:

![News tab with a cross-site iframe](/coffee-codex/webgpu-safety/cross-site-iframe-renderers.webp)

## GPU

Ok, let's say we want to do something more complicated with our photo editor. Let's add a blur filter that runs on the GPU.

The code that does the blurring is called a compute shader. Here's what it looks like in WGSL:

```wgsl
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var output: texture_storage_2d<rgba8unorm, write>;

// Use separate input and output textures of the same size.
@compute @workgroup_size(8, 8)
fn blur(@builtin(global_invocation_id) id: vec3<u32>) {
    let size = textureDimensions(source, 0);
    // Skip extra invocations from workgroups that extend past the image.
    if (any(id.xy >= size)) {
        return;
    }

    let pixel = vec2<i32>(id.xy);
    let lastPixel = vec2<i32>(size) - vec2<i32>(1);
    var sum = vec4<f32>(0.0);

    for (var y = -1; y <= 1; y++) {
        for (var x = -1; x <= 1; x++) {
            let neighbor = clamp(pixel + vec2<i32>(x, y), vec2<i32>(0), lastPixel);
            sum += textureLoad(source, neighbor, 0);
        }
    }

    textureStore(output, pixel, sum / 9.0);
}
```

The idea is that to blur one pixel, I only need that pixel and its neighbors from the original photo. Every invocation reads from the same original image and writes to a different spot in the output image. I can do the same work for thousands of pixels at once because none of them needs to wait for another pixel to finish.

```wgsl
fn blur(@builtin(global_invocation_id) id: vec3<u32>) {
    // ...
    let pixel = vec2<i32>(id.xy);
    // ...
    textureStore(output, pixel, sum / 9.0);
}
```

Where does `id` come from? The photo editor's JavaScript asks WebGPU to launch a grid of these invocations. The GPU gives each invocation a position in that grid. If the ID is `(5, 2, 0)`, this invocation writes the blurred pixel at `(5, 2)`.

The JavaScript also sets up two textures. A texture here is a grid of pixels the GPU can read or write. The editor puts the original photo in `source` and gives the shader a separate texture called `output` to fill in. To show the blurred photo, it can tell the GPU to draw `output` to a canvas. The pixels can stay on the GPU the whole time.

![WebGPU blur flow](/coffee-codex/webgpu-safety/blur-flow.webp)

JavaScript submits the work on the CPU. Chromium's GPU process also runs on the CPU and uses the graphics driver to send the work to the GPU, where the shader runs. The slider below uses CSS blur to show the effect and simulates the WebGPU steps.

<webgpu-trace data-mode="gpu"></webgpu-trace>

## Isolation

Ok one more thing (which was the whole point of this post). Take this line:

```wgsl
sum += textureLoad(source, neighbor, 0);
```

Each invocation can read other pixels in `source`. That's how the blur works. But say I'm at the left edge of the image and ask for the pixel one spot further left. What keeps that read from reaching someone else's GPU memory?

In my shader, I have a `clamp` function which handles this, but what if I made a mistake and forgot it? I still shouldn't be allowed to access other memory, so what does WebGPU do?

If I forget the clamp, the GPU still knows how wide the texture is because the driver gave it that information when it set up the texture. When `textureLoad` asks for a pixel, the GPU's texture unit uses that width to keep the read inside the texture.

The driver sets up the GPU’s memory mappings and texture dimensions, the GPU enforces those limits, and WebGPU controls which textures your shader gets in the first place.

## References

- https://www.w3.org/TR/webgpu/#security-considerations
- https://chromium.googlesource.com/chromium/src/+/main/docs/security/research/graphics/webgpu_technical_report.md
- ChatGPT for clarifications
