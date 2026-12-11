---
layout: about
title: about
permalink: /
subtitle: PhD candidate in applied mathematics · adjoint methods and sensitivity analysis, from ODEs to large-scale inverse problems

profile:
  align: right
  image: prof_pic.jpeg # your photo, in assets/img/
  image_circular: true # crops the image to make it circular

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
I'm a Physics MSc and a PhD candidate in applied mathematics, focusing on sensitivity analysis of differential equations and PDE-constrained optimization applied to inverse problems, in specific Electrical Impedance Tomography.

I'm interested in numerical methods for differential equations and nonlinear constrained/unconstrained optimization.

My personal interests are video games, horror movies and playing the guitar, in no particular order.

## projects

<!-- Projects are listed in _data/projects.yml: edit that file to change titles and descriptions or to add a picture or video. -->

{% include project_rows.liquid %}

## skills

- **Languages:** C++, MATLAB, Python
- **Numerical methods:** finite element methods, adjoint sensitivity analysis, automatic differentiation, adaptive Runge–Kutta methods, PDE-constrained optimization, inverse problems (EIT, mdEIT)
- **Performance:** SIMD vectorization
- **Libraries:** PETSc (solvers, and its DMPlex/PetscFE finite element tools), Boost.Odeint, AADC, EIDORS
- **Meshing:** Gmsh, Netgen
- **Tools:** CMake, GoogleTest, Git, Linux
