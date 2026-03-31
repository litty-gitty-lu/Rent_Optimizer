# Rent Splitter

A lightweight, no-dependency web app for splitting rent fairly among roommates when rooms are different sizes. Built with plain HTML, CSS, and JavaScript — no frameworks, no installs, just open and use.

## The Problem

Equal rent splits are simple but unfair when rooms vary in size. Pure square footage splits are fair but can push larger rooms over a personal budget cap. This tool solves both issues by letting you set a maximum any one person pays, then choosing how to distribute the remainder.

## Features

- Input room dimensions in **inches** (L × W auto-converted to sq ft) or directly in **sq ft**
- Supports up to **10 rooms**
- Configurable **total rent** and **per-person cap**
- Three splitting methods:

| Option | How it works |
|--------|-------------|
| **Option 1 — Cap & redistribute** | Rooms exceeding the cap are set to the maximum. The remaining rent is distributed among smaller rooms proportionally by sq footage. |
| **Option 2 — Flat fee + sq ft rate** | Total rent is split into a flat fee shared equally by all roommates, plus a sq footage charge. An interactive slider lets you blend the two. The slider auto-limits so nobody exceeds the cap. |
| **Option 3 — Pure sq ft (reference)** | Everyone pays the same rate per sq ft. Shown for reference — flags any rooms that exceed the cap. |

## Getting Started

No installation required.

```bash
# Clone the repo
git clone https://github.com/your-username/rent-splitter.git

# Open in your browser
open index.html
```

Or just download the files and double-click `index.html`.

If you use VS Code, right-click `index.html` and select **Open with Live Server** for auto-refresh on edits.

## Project Structure

```
rent-splitter/
├── index.html   # markup and layout
├── style.css    # styling
└── script.js    # rent splitting logic
```

## Built With

- Vanilla HTML, CSS, and JavaScript
- Zero dependencies, zero build step

## Use Case

Originally built to split a 4-bedroom apartment with rooms ranging from ~84 to ~141 sq ft and a $7,150/month lease, with a $1,800 per-person cap. Generalized to work for any number of rooms and any rent amount.