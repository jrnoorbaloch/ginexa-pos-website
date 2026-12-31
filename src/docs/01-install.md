---
title: Install Ginexa POS
group: Start here
description: Install the program on a Windows PC and choose what it is for.
---
You need Windows 10 (version 1809 or newer) or Windows 11, 64 bit, and the right to install programs.

## Run the installer
1. Download the installer from the [download page](/download/) and open it.
2. Windows may say that it does not know the program. Compare the SHA-256 shown on the download page, then choose **More info** and **Run anyway**.
3. Type the admin password. You get it from GinexaTech. Without it, only the demo can be installed.
4. Choose what this PC is for.

## What this PC is for
| Choice | When |
|---|---|
| ERPNext | your company uses ERPNext v15 |
| My own business: one PC | a single counter |
| My own business: server | the main PC of a shop with several counters |
| My own business: counter | every other PC of that shop |
| Demo | you only want to look |

> A PC works in one way only. A single PC can become the server later and takes its data along. Any other change needs a new installation.

## Update
Run the newer installer over the old one. Your sales and settings stay. With several counters, update the server PC first, then the counters.

## What the installer does
- It puts the program into `Program Files\Ginexa POS`. Nothing else has to be installed before.
- It adds the *Edge WebView2 Runtime* of Microsoft if it is missing. Windows 11 already has it. Without internet the program still installs and sells; only printing waits until it is there.
- For a server it also sets up the PostgreSQL database and starts it with Windows.
- By choice it starts Ginexa POS with Windows, and allows kitchen screens in the firewall.

## Remove the program
Use *Installed apps* in Windows. Your data stays in `C:\ProgramData\GinexaPOS`, because it may hold sales that were not sent yet. Delete that folder by hand only if you are sure.
