---
title: One server, several counters
group: Several counters
description: Connect all counters of a shop to one PC, by cable or Wi-Fi.
---
The server PC keeps the books in a PostgreSQL database, which the installer brings along. It starts with Windows; nobody has to log in. You can sell on the server PC too.

## Set up the server
Install Ginexa POS on the main PC and choose *My own business*, then *server*. Do you already work on a single PC? Open **Back office › Server & counters** and press **Make this PC the server**. All data moves along.

![Make this PC the server](/img/server.png)

## Connect a counter
1. On the server: **Back office › Server & counters › New code**.
2. On the counter: install, choose *counter*, and type the code. It works once and for 15 minutes.

The counter finds the server by itself, as long as both are in the same network.

## Fixed address
**Set static IP** gives the server PC a fixed address. **Automatic (router)** takes it back. Counters also find the server again after its address has changed.

## When the server is off
Counters go on selling. The sales wait on the counter and are sent when the server is back. Spending points and the back office need the server.

## Who may see the books
A counter shows the back office only if you switch it on for that counter in **Server & counters**. Products, prices and taxes are changed on the server PC.

## Ports
Your firewall has to allow these in the local network only: 8790 TCP (counters) and 8791 UDP (finding the server). Do not open them to the internet.

## What each PC decides for itself
Kind of business, printers, kitchens, layout, colours, scale and kitchen screen belong to each PC. So a shop can have a restaurant counter and a retail counter at the same server.

## Take a counter away
In **Server & counters** choose *Switched off* for it. Do that when a PC is sold or lost. First check at the counter that no sales are waiting.

## Good habits
- Choose a PC for the server that stays on while the shop is open.
- Connect it by cable, not by Wi-Fi.
- Update the server first, then the counters.
- Switch on [backups](/docs/backup/) with a second folder.
