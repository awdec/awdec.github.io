---
title: Moku OJ
subtitle: "awdec/Moku-OJ"
subtitle_en: "awdec/Moku-OJ"
repo: https://github.com/awdec/Moku-OJ
category: Project
slug: oj
order: 10
featured: true
---

全新架构、从零搭建，React 19、Go 1.27、PostgreSQL、Redis 7、go-judge，Web 服务和 Judge 服务双宿主机隔离部署。

## 一次提交的路径

提交代码 → 进入队列 → 沙箱评测 → 查看结果

## 提交之后发生了什么

提交进入队列后，由独立的判题进程在 go-judge 沙箱中执行。应用服务和判题服务分开部署，分别处理日常访问和运行代码的负载。

## 同一道题，三种反馈

训练时，我有时只想知道程序能否通过全部测试，有时还想知道自己拿到了哪些部分分。为此，我把评测模式和测试点结果分开呈现，让选手既能查看总成绩，也能追查具体失败的用例。

## 隔离判题负载

把判题服务部署到独立机器后，编译和运行程序不再占用应用服务器的计算资源。代价是多了一条要维护的任务队列，排查延迟时也要区分排队时间和实际运行时间。

<!-- en -->

Built from scratch on a new architecture: React 19, Go 1.27, PostgreSQL, Redis 7, and go-judge, with the web and judge services deployed on separate hosts.

## A submission’s journey

Submit → Queue → Sandbox → Verdict

## After submission

A worker takes submissions from a queue and runs them in a go-judge sandbox. The application and judging services run on separate hosts.

## Three ways to score a solution

Sometimes I want a single verdict. Other times I want to see where a partial solution earned points. I show the scoring mode separately from individual test results so a contestant can follow the overall result down to a failing case.

## Isolating the judge

A separate judge keeps compilation and execution off the application server. The trade-off is another queue to maintain. When a result arrives late, I need to distinguish time spent waiting from time spent running the code.
