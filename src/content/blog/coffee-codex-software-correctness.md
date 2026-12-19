---
title: "Coffee Codex - Software Correctness"
description: "What does it mean for software to be correct?"
pubDate: "Dec 19, 2026"
heroImage: "/coffee-codex/software-correctness/cover.webp"
heroImageWidth: 1922
heroImageHeight: 1078
---

## Introduction

It's the last Coffee Codex of the year! I'm going on vacation soon. So let's read some Marc Brooker :)

I'm at Capital One Café reading [this post](https://brooker.co.za/blog/2026/12/08/incorrectness.html) by Marc Brooker. Software correctness has been coming up everywhere lately. If you give an agent a good verification loop, it can iterate endlessly and build some crazy stuff. But how do you know it's checking the right thing?

<img src="/coffee-codex/software-correctness/coffee-1280.webp" srcset="/coffee-codex/software-correctness/coffee-640.webp 640w, /coffee-codex/software-correctness/coffee-1280.webp 1280w" sizes="(min-width: 768px) 672px, calc(100vw - 3rem)" width="1280" height="1707" alt="Iced coffee at Capital One Café" loading="lazy" decoding="async" />

## Formal Verification

I've written a bunch about formal verification in the past, covering everything from TLA+ to P to Hydro. Yesterday I came across [TLA+ in TypeScript](https://github.com/aidenybai/tla-ts), which I thought was pretty cool. It's a library that transpiles TypeScript into TLA+ so you can check your code for correctness.

I don't really have an opinion on formal verification yet. I know it's useful in some domains (hardware engineers have been doing it for decades), but I wonder if the notion of "replace all unit tests with proofs" is going too far. I don't know. Maybe it makes sense if agents are writing the proofs. Anyways, let's read Marc's post.

## "Prove it"

Marc starts the post by talking about how he built a time-based lock for DDB. He thought it had the "lowest bug density" of any code he'd written in the past 30 years. And then 37 issues were found in the repo. It looks like most of them weren't critical (bugs in build scripts, documentation issues, etc.), but a few did affect correctness.

Of course, Marc is a way better engineer than I am and an expert in his field. So should those of us who aren't experts even bother with formal verification? Like, if Marc didn't end up with a bug-free implementation, what's the point of me telling my agent to "prove it"? What exactly am I asking it to prove? Marc calls this "vibe speccing," which I think is great.

## Still an improvement

To be very clear, I'm optimistic about all of this. A proof can still be useful even if it doesn't catch every bug. Before agents, there was no world in which it was feasible to write proofs for every program. I don't think `tla-ts` would have existed either.

I see people tackling this problem from two angles. The first is to take existing code and write proofs about it, like we just talked about. AWS is working on this with [C2](https://www.aboutamazon.com/news/aws/aws-project-c2-finds-bugs-ai-models-miss), and I'm looking forward to seeing how that develops.

The second is to write the program in a higher-level language that compiles down to "correct" code. In a sense, that's easier. The hard part is adoption. What do you do with all the software we've already written in other languages? Still, I'm very excited about where frameworks like [Hydro](https://hydro.run/) are going.

That's it for this very short post to end the year. Excited for 2027! I think it'll be a good year.

## References

- https://brooker.co.za/blog/2026/12/08/incorrectness.html
