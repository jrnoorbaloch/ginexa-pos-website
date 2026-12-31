---
title: Common problems
group: Problems
description: What to look at first when something does not work.
---
## No receipt comes out
- Is the printer on, and does it have paper?
- Is it chosen and switched on in **Settings › Printers**?
- Is automatic printing on? **F12** always prints, **F10** only when it is on.
- Network printer: has its IP address changed?

## The barcode scanner does nothing
Click into the search box and scan. If nothing is typed there, the scanner is not connected or needs its USB keyboard mode. If the code is typed but nothing is added, no product has that barcode, or it is inactive.

## I cannot open the settings
Settings are for the admin only. The menu shows a lock for everybody else.

## The counter does not find the server
1. Is the server PC on?
2. Are both in the same network?
3. Does a firewall on the server PC block port 8790 TCP or 8791 UDP?
4. Did the code run out? It works for 15 minutes and once.

You can go on selling on the counter meanwhile, if it was connected before.

## New sales are blocked
The 30 days or the licence are over. See [Licence](/docs/licence/).

## Sales stay on pending
See [Is everything in ERPNext?](/docs/sync/).

## Something else
Logs are in `C:\ProgramData\GinexaPOS\logs`. [Write to us](/contact/?topic=Problem) what you did, what you saw, and the version from **Settings**.

## The drawer does not open
The cable of the drawer goes into the receipt printer, not into the PC. Switch the drawer on for that printer in **Settings › Printers** and press **Test drawer**.

## The receipt is cut off at the side
Choose the right paper size, 58 or 80 mm, then change the margins.

## A product cannot be found
Is it inactive, or not for sale? Look in the product table with **Show inactive**.

## The total is not what I expected
Look at the lines of the bill: an [offer](/docs/offers/), a service charge or a tax may be on it. The time at which the bill was started decides about happy hours.

## The kitchen screen shows old orders
Reload the page in the browser. If it stays that way, check if the PC of the counter is on and in the same network.
