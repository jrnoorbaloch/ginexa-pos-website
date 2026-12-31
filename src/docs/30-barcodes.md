---
title: Barcodes, scales and labels
group: Retail and tickets
description: Scan, weigh and print shelf labels.
---
## Barcodes
Scan a product on the sale screen to sell it. In the product table of the back office a known barcode opens the product, and an unknown one opens a new product with it.

## Barcodes with weight or price
Label scales print barcodes that contain the weight or the price. Switch them on in **Settings › Business** and set the start of the code, how many digits are the product, and how many are the value.

| 21 | 00101 | 01250 | 7 |
|---|---|---|---|
| start | product | 1.250 kg | check digit |

## A scale on a cable
Choose the COM port in **Settings › Business**. Products sold by weight (unit `Kg`) then ask the scale. **Weigh** reads it again.

## Shelf labels
**Labels** in the product table: choose products and copies. The label printer and the size in millimetres are in **Settings › Business**, the design is the template *Product Label*.

## Several barcodes for one product
Type them all into the field *Barcode*, with a comma between them. For goods without a barcode press **Make**: the program gives a new number, and you print the label yourself.

## A scale label, step by step
1. Look at a label of your scale and find the 13 digits.
2. In **Settings › Business** switch on *Read scale label barcodes*.
3. Type the start of the code (prefix), for example 21, or 20-29 for all of them.
4. Set how many digits are the product and how many are the value, and if the value is a weight or a price.
5. Give the product the number from the label as its barcode.
6. Scan a label. The weight stands on the bill.

## Stock at the counter
In a retail shop the button **Stock** shows what is left. The tiles can show it too: **Settings › Business › Show stock on product tiles**.
