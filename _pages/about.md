---
layout: about
title: about
permalink: /
banner_image: #dg-maxwell-banner-L7.jpg
subtitle: "PhD candidate in applied mathematics | numerical software for PDEs: finite elements, adjoint methods, inverse problems"

about_heading: about me # title of the first section (bio and photo)

profile:
  align: right
  image: prof_pic.jpeg # your photo, in assets/img/
  width: 25% # photo width on computers, as a share of the page's content column (25% was the previous size); phones always use 60%
  image_circular: false # true crops the photo round; false keeps it a rectangle with slightly rounded corners
  more_info: > # caption under the photo, one <p> per line
    <p>PhD candidate</p>
    <p>Applied Mathematics</p>
    <p>University of Aveiro</p>
    <p>Aveiro, Portugal</p>

selected_papers: true # set to true to list papers marked as "selected={true}" in _bibliography/papers.bib
social: true # includes social icons at the bottom of the page (edit _data/socials.yml)
contact_email: rui.carlos.andrade.martins@gmail.com # envelope icon after the social icons; clicking copies the address

announcements:
  enabled: false # set to true to show news items from the `_news` folder
  scrollable: true
  limit: 5

#latest_posts:
#  enabled: true
#  scrollable: true # adds a vertical scroll bar if there are more than 3 new posts items
#  limit: 3 # leave blank to include all the blog posts
---

<!-- Replace this paragraph with a short bio: who you are, what you work on, and what you're interested in. -->
I'm a Physics MSc and a PhD candidate in applied mathematics at the University of Aveiro. I write numerical software for differential equations: finite element and discontinuous Galerkin solvers, adjoint sensitivity analysis, and PDE-constrained optimization for inverse problems, specifically Electrical Impedance Tomography.

**I'm looking for a role in numerical simulation and scientific software, in industry or as a postdoc, starting in February 2027**, developing finite element solvers or, more broadly, numerical methods for differential equations. I can work on-site in Portugal or remotely.

My personal interests are video games, horror movies and playing the guitar, in no particular order.

{% include favourites_box.liquid %}

## projects

<!-- Projects are listed in _data/projects.yml: edit that file to change titles and descriptions or to add a picture or video. -->

{% include project_rows.liquid %}

## skills

**Programming languages and tooling**

{% include tooling_tiles.liquid %}

**Numerical methods**

{% include skill_chips.liquid %}
