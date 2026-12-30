---
layout: page
title: Co-Production Lab
permalink: /co-production-lab/
eyebrow: Louisiana State University
lead: "The Co-Production Lab studies and practices how communities, scientists and designers plan for climate resilience together."
---

## What we do

Co-production brings local and traditional knowledge together with scientific
analysis and design, so that the people who live with coastal change help
shape the plans made for it. The lab applies this approach in research,
in design studios and in work with community partners across coastal
Louisiana.

## Current work

<ul>
  {%- assign lab_projects = site.projects | sort: "order" -%}
  {%- for project in lab_projects %}
  <li><a href="{{ project.url | relative_url }}">{{ project.title | escape }}</a></li>
  {%- endfor %}
</ul>

## Partners

- Pointe-au-Chien Indian Tribe
- Coalition to Restore Coastal Louisiana
- Louisiana Sea Grant
- Pontchartrain Conservancy
- LSU Coastal Ecosystem Design Studio
- Dana Brown & Associates
- University of Georgia

## People

{% include people.html %}

## Get involved

Students, community partners and collaborators are welcome to get in touch at
[{{ site.author.email }}](mailto:{{ site.author.email }}).
