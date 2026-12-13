---
# Empty front matter on purpose: it makes Jekyll treat this file as a page, so the jekyll-terser
# minifier (which needs a JavaScript runtime and silently drops the file when there's none, as on
# Rui's machine) leaves it alone. Jekyll strips these lines from the output.
---
/*
 * Favourites physics box (home page, below the "about me" text).
 *
 * Balls from _data/favourites.yml (markup: _includes/favourites_box.liquid) live in an invisible box and
 * are simulated with Matter.js (assets/js/matter.min.js, 0.20.0). Matter.js only does the physics: each
 * ball is an ordinary HTML element that this script moves to its body's position every frame. They
 * start asleep on the floor; visitors can grab and throw them.
 *
 * Grabbing uses this script's own pointer handling and a Matter.Constraint, not Matter.MouseConstraint:
 * Matter's Mouse cancels every touch and wheel event inside its element, which would stop the page from
 * scrolling over the box on phones.
 */
(function () {
  "use strict";

  // ---- Tuning (edit freely) -------------------------------------------------------------------------
  var BALL_DIAMETER = 64; // px; keep in step with .fav-ball's width/height in _layouts/about.liquid
  var RESTITUTION = 0.6; // bounciness: 0 = no bounce, 1 = perfectly elastic
  var FRICTION = 0.05; // sliding friction between balls and walls
  var FRICTION_AIR = 0.01; // air drag
  var GRAVITY_Y = 1; // gravity strength (Matter's default is 1)
  var DRAG_STIFFNESS = 0.2; // how tightly a grabbed ball follows the pointer (0..1)
  var MIN_HEIGHT = 160; // px; the box never gets shorter than this on computers
  // -------------------------------------------------------------------------------------------------

  var Matter = window.Matter;
  var box = document.querySelector("[data-fav-box]");
  if (!Matter || !box) return;

  var Engine = Matter.Engine,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    Body = Matter.Body,
    Composite = Matter.Composite,
    Events = Matter.Events,
    Sleeping = Matter.Sleeping;

  var r = BALL_DIAMETER / 2;
  var WALL = 100; // wall thickness, px (walls sit just outside the box)
  var profile = document.querySelector(".post article .profile");

  var engine = Engine.create({
    enableSleeping: true,
    gravity: { x: 0, y: GRAVITY_Y, scale: 0.001 },
  });
  var runner = Runner.create();
  var running = false;
  var visible = false;
  var walls = [];
  var size = { w: 0, h: 0 };

  // Height: on computers the photo floats beside the bio, so stretch the box down to the bottom of the
  // photo caption; on phones (photo not floated) keep the CSS height.
  function measure() {
    if (profile && getComputedStyle(profile).float !== "none") {
      var top = box.getBoundingClientRect().top;
      var bottom = profile.getBoundingClientRect().bottom;
      var h = Math.max(MIN_HEIGHT, Math.round(bottom - top));
      if (Math.abs(box.offsetHeight - h) > 0.5) box.style.height = h + "px";
    } else if (box.style.height) {
      box.style.height = "";
    }
    return { w: box.clientWidth, h: box.clientHeight };
  }

  function buildWalls(w, h) {
    if (walls.length) Composite.remove(engine.world, walls);
    var opts = { isStatic: true, friction: FRICTION, restitution: RESTITUTION };
    walls = [
      Bodies.rectangle(w / 2, h + WALL / 2, w + 2 * WALL, WALL, opts), // floor
      Bodies.rectangle(w / 2, -WALL / 2, w + 2 * WALL, WALL, opts), // ceiling
      Bodies.rectangle(-WALL / 2, h / 2, WALL, h + 2 * WALL, opts), // left
      Bodies.rectangle(w + WALL / 2, h / 2, WALL, h + 2 * WALL, opts), // right
    ];
    Composite.add(engine.world, walls);
  }

  // Balls: one body per .fav-ball, evenly spaced on the floor, asleep.
  var els = Array.prototype.slice.call(box.querySelectorAll(".fav-ball"));
  size = measure();
  var balls = els.map(function (el, i) {
    var x = ((i + 1) * size.w) / (els.length + 1);
    var body = Bodies.circle(x, size.h - r, r, {
      restitution: RESTITUTION,
      friction: FRICTION,
      frictionAir: FRICTION_AIR,
    });
    Composite.add(engine.world, body);
    Sleeping.set(body, true);
    return { el: el, pic: el.querySelector(".fav-ball__pic"), body: body };
  });
  buildWalls(size.w, size.h);
  els.forEach(function (el) {
    el.style.left = ""; // drop the no-JS row layout written by the include
    el.style.bottom = "";
  });
  box.classList.add("is-live"); // positions now come from translate() (see .fav-box.is-live in about.liquid)

  // Re-measure and keep every ball inside the (possibly resized) box.
  function layout() {
    var s = measure();
    if (s.w === size.w && s.h === size.h) return;
    var oldFloor = size.h - r;
    size = s;
    buildWalls(s.w, s.h);
    balls.forEach(function (b) {
      if (grab && grab.ball === b) return;
      var p = b.body.position;
      var x = Math.min(Math.max(p.x, r), Math.max(r, s.w - r));
      var y = Math.min(Math.max(p.y, r), Math.max(r, s.h - r));
      if (b.body.isSleeping && Math.abs(p.y - oldFloor) < 2) {
        // Resting on the old floor: move it straight onto the new one, still asleep (no motion).
        Body.setPosition(b.body, { x: x, y: s.h - r });
      } else if (x !== p.x || y !== p.y || b.body.isSleeping) {
        // Otherwise let the physics settle it (and separate any balls the clamp pushed together).
        Body.setPosition(b.body, { x: x, y: y });
        Sleeping.set(b.body, false);
      }
    });
    render();
    wake();
  }

  // Safety net: a ball pulled or thrown hard enough can pass through a wall; put it back inside and
  // drop its outward speed.
  function keepInside() {
    balls.forEach(function (b) {
      var body = b.body,
        p = body.position,
        v = body.velocity;
      var x = Math.min(Math.max(p.x, r), Math.max(r, size.w - r));
      var y = Math.min(Math.max(p.y, r), Math.max(r, size.h - r));
      if (x !== p.x || y !== p.y) {
        Body.setPosition(body, { x: x, y: y });
        Body.setVelocity(body, { x: x !== p.x ? 0 : v.x, y: y !== p.y ? 0 : v.y });
      }
    });
  }

  function render() {
    balls.forEach(function (b) {
      var p = b.body.position;
      b.el.style.transform = "translate(" + (p.x - r).toFixed(1) + "px, " + (p.y - r).toFixed(1) + "px)";
      if (b.pic) b.pic.style.transform = "rotate(" + b.body.angle.toFixed(3) + "rad)";
    });
  }
  Events.on(engine, "afterUpdate", function () {
    keepInside();
    render();
    // Nothing moving and nothing held: stop the loop until a grab or a resize wakes something.
    if (!grab && balls.every(function (b) { return b.body.isSleeping; })) stop();
  });
  render();

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(layout);
    ro.observe(box.parentElement);
    if (profile) ro.observe(profile);
  }
  window.addEventListener("resize", layout);

  // ---- Grab, throw, tap ----------------------------------------------------------------------------
  // A press on a ball grabs it: a spring (Matter.Constraint) pulls the ball towards the pointer, and on
  // release the ball keeps the speed it had, so a quick flick throws it. A press that barely moves is a
  // tap: it shows that ball's name (phones have no hover). A press on empty space is left to the
  // browser, so the page still scrolls on phones (.fav-box has touch-action: pan-y).
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TAP_DISTANCE = 6; // px a press may move and still count as a tap
  var grab = null; // { ball, id, start, moved, constraint }

  // Keep the spring's target inside the box: pulling it far outside would drag the ball through a wall.
  function clampToBox(p) {
    return {
      x: Math.min(Math.max(p.x, r), Math.max(r, size.w - r)),
      y: Math.min(Math.max(p.y, r), Math.max(r, size.h - r)),
    };
  }
  function boxPoint(e) {
    var rect = box.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function ballFor(el) {
    for (var i = 0; i < balls.length; i++) if (balls[i].el === el) return balls[i];
    return null;
  }
  function showLabel(ball) {
    balls.forEach(function (b) {
      b.el.classList.toggle("is-labelled", b === ball && !b.el.classList.contains("is-labelled"));
    });
  }

  box.addEventListener("pointerdown", function (e) {
    var el = e.target.closest && e.target.closest(".fav-ball");
    var ball = el && ballFor(el);
    if (!ball) {
      showLabel(null);
      return;
    }
    if (grab || e.button > 0) return;
    e.preventDefault();
    try {
      el.setPointerCapture(e.pointerId);
    } catch (err) {
      /* synthetic or already-released pointer: dragging still works through bubbling */
    }
    var p = boxPoint(e);
    var body = ball.body;
    Sleeping.set(body, false);
    // Grab offset from the centre, so the ball hangs from the point that was grabbed. Matter wants it in
    // world coordinates at creation: it records the body's angle and rotates the offset from there.
    p = clampToBox(p);
    var dx = p.x - body.position.x,
      dy = p.y - body.position.y;
    var constraint = Matter.Constraint.create({
      pointA: { x: p.x, y: p.y },
      bodyB: body,
      pointB: { x: dx, y: dy },
      stiffness: DRAG_STIFFNESS,
      damping: 0.1,
      length: 0,
    });
    Composite.add(engine.world, constraint);
    grab = { ball: ball, id: e.pointerId, start: boxPoint(e), moved: false, constraint: constraint };
    el.classList.add("is-grabbing");
    wake();
  });

  box.addEventListener("pointermove", function (e) {
    if (!grab || e.pointerId !== grab.id) return;
    var p = boxPoint(e);
    if (Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > TAP_DISTANCE) grab.moved = true;
    p = clampToBox(p);
    grab.constraint.pointA.x = p.x;
    grab.constraint.pointA.y = p.y;
  });

  function release(e) {
    if (!grab || e.pointerId !== grab.id) return;
    var g = grab;
    grab = null;
    Composite.remove(engine.world, g.constraint);
    g.ball.el.classList.remove("is-grabbing");
    // Matter keeps a leftover "constraint impulse" on the body and adds it to the position on the next
    // steps even after the constraint is gone, which kicks the ball; clear it.
    var imp = g.ball.body.constraintImpulse;
    imp.x = 0;
    imp.y = 0;
    imp.angle = 0;
    if (reduceMotion) {
      // No throwing for visitors who ask for less motion: the ball just drops.
      Body.setVelocity(g.ball.body, { x: 0, y: 0 });
      Body.setAngularVelocity(g.ball.body, 0);
    }
    if (!g.moved && e.type === "pointerup") showLabel(g.ball);
  }
  box.addEventListener("pointerup", release);
  box.addEventListener("pointercancel", release);

  // Keep a held ball awake even while the pointer rests (Matter would otherwise put it to sleep).
  Events.on(engine, "beforeUpdate", function () {
    if (grab) Sleeping.set(grab.ball.body, false);
  });

  // Run the simulation only while the box is on screen and something can move (see afterUpdate above).
  function wake() {
    if (visible && !running) {
      running = true;
      Runner.run(runner, engine);
    }
  }
  function stop() {
    if (running) {
      running = false;
      Runner.stop(runner);
    }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      visible ? wake() : stop();
    }).observe(box);
  } else {
    visible = true;
    wake();
  }
})();
