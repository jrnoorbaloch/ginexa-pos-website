---
title: Is everything in ERPNext?
group: ERPNext
description: Read the sync state and solve waiting sales.
---
The top right of the sale screen shows the state:

| It shows | Meaning |
|---|---|
| Synced | everything has arrived |
| pending | sales are waiting and will be sent by themselves |
| Offline | no connection; go on selling |

Click it to see the reason, the waiting sales, and **Sync now**. A red bar appears when a sale has waited longer than 10 minutes.

## A sale shows an error
Open it in **Sales history** and read the message. The usual reasons:

- The product is out of stock on the server. Correct the stock, or allow negative stock.
- An account, cost center or warehouse is missing in the POS Profile.
- The accounting period is closed.

Correct it in ERPNext, then send the sale again from Sales history. It is never booked twice.

> Do not remove the program or its data folder while sales are waiting.

## In the morning and in the evening
Look at the state before you open and after you close. If everything is sent, the day in ERPNext and the Z report show the same total.

## Why is it not instant?
The receipt never waits for the server. The bill is saved on the PC, the receipt prints, and then the bill is sent. On a slow server that can take some moments, and the cashier does not notice.
