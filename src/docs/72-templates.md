---
title: Change the receipt
group: Settings
description: Logo, header, footer, and your own template with live preview.
---
Name, address and logo come from **My company**, or from ERPNext.

## Your own template
**Settings › Printers › Print-template** has the receipt, the kitchen ticket, the reports and the label. They are HTML with **Jinja**, as in print formats of ERPNext. The preview shows a sample sale or your last real one. *Variables / help* lists every field.

![Template editor](/img/template.png)

1. Press **Duplicate** and change the copy. **Built-in design** brings the original back.
2. Change one thing, look at the preview, save.
3. Print one receipt.

Urdu, Arabic and any font of Windows can be printed. A template you never changed gets new lines by itself after an update; one you changed stays as it is.

## Examples
A line of thanks at the end:

```
<div class="c">Thank you! See you soon.</div>
```

Only for delivery orders:

```
{% if doc.order_type == "Delivery" %}<div>Rider: call before you arrive</div>{% endif %}
```

## Which template is used
One template of each kind is the default (**Set default**). A printer can also have its own, for example a kitchen ticket with bigger letters for the grill.

> A mistake cannot break a sale. If a template does not work, take **Built-in design**.
