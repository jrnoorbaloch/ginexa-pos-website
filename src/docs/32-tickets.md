---
title: Sell printed tickets
group: Retail and tickets
description: Scan tickets with a number; none is sold twice.
---
Choose **Ticket** in **Settings › Business**, then scan the barcode of the ticket. The kind of ticket is found in this order:

1. The whole code is the barcode of a product.
2. The start of the code is the barcode of a product: `VIP` for `VIP000123`.
3. Otherwise the product you chose as default ticket.

Every ticket gets its own line with its number. A number that was already sold is refused, until it is refunded.

## Set it up
1. Make one product for each kind of ticket, for example *Day ticket* and *VIP*.
2. Give it the letters or digits with which its codes begin as barcode, for example `VIP`.
3. In **Settings › Business** switch on *Match ticket codes by item barcode prefix*.
4. Choose a *default ticket* for all other codes, or leave it empty.
5. Switch on the barcode scanner in **Settings › General**.

## At the gate
Scan the tickets one after the other, then press **F12**. If a number is refused, look it up in the [sales history](/docs/history/): the bill shows when it was sold and by whom.
