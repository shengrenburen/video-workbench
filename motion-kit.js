/*!
 * VideoMotion 0.1.0 — deterministic motion helpers for frame-by-frame canvas video.
 *
 * Easing curves follow Motion Canvas's timing functions:
 *   https://github.com/motion-canvas/motion-canvas (MIT License, Copyright (c) 2022 motion-canvas)
 * The formulas originate from https://easings.net/.
 * Spring presets and the spring model are adapted from Motion Canvas's spring.ts (MIT).
 * The interpolate() helper is modeled after Remotion's interpolate() API.
 *
 * All functions are pure: the same time t always produces the same value.
 */
(function (global) {
  'use strict';

  function map(from, to, value) {
    return from + (to - from) * value;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // ---------- easing curves (normalised progress -> normalised progress) ----------
  function linear(value, from, to) {
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInSine(value, from, to) {
    value = 1 - Math.cos((value * Math.PI) / 2);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutSine(value, from, to) {
    value = Math.sin((value * Math.PI) / 2);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutSine(value, from, to) {
    value = -(Math.cos(Math.PI * value) - 1) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInQuad(value, from, to) {
    value = value * value;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutQuad(value, from, to) {
    value = 1 - Math.pow(1 - value, 2);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutQuad(value, from, to) {
    value = value < 0.5 ? 2 * value * value : 1 - Math.pow(-2 * value + 2, 2) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInCubic(value, from, to) {
    value = value * value * value;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutCubic(value, from, to) {
    value = 1 - Math.pow(1 - value, 3);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutCubic(value, from, to) {
    value = value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInQuart(value, from, to) {
    value = value * value * value * value;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutQuart(value, from, to) {
    value = 1 - Math.pow(1 - value, 4);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutQuart(value, from, to) {
    value = value < 0.5 ? 8 * value * value * value * value : 1 - Math.pow(-2 * value + 2, 4) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInQuint(value, from, to) {
    value = value * value * value * value * value;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutQuint(value, from, to) {
    value = 1 - Math.pow(1 - value, 5);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutQuint(value, from, to) {
    value = value < 0.5 ? 16 * value * value * value * value * value : 1 - Math.pow(-2 * value + 2, 5) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInExpo(value, from, to) {
    value = value === 0 ? 0 : Math.pow(2, 10 * value - 10);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutExpo(value, from, to) {
    value = value === 1 ? 1 : 1 - Math.pow(2, -10 * value);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutExpo(value, from, to) {
    value = value === 0 ? 0 : value === 1 ? 1 : value < 0.5 ? Math.pow(2, 20 * value - 10) / 2 : (2 - Math.pow(2, -20 * value + 10)) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInCirc(value, from, to) {
    value = 1 - Math.sqrt(1 - Math.pow(value, 2));
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutCirc(value, from, to) {
    value = Math.sqrt(1 - Math.pow(value - 1, 2));
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutCirc(value, from, to) {
    value = value < 0.5 ? (1 - Math.sqrt(1 - Math.pow(2 * value, 2))) / 2 : (Math.sqrt(1 - Math.pow(-2 * value + 2, 2)) + 1) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInBack(value, from, to) {
    var s = 1.70158;
    value = (s + 1) * value * value * value - s * value * value;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeOutBack(value, from, to) {
    var s = 1.70158;
    value = 1 + (s + 1) * Math.pow(value - 1, 3) + s * Math.pow(value - 1, 2);
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }
  function easeInOutBack(value, from, to) {
    var s = 1.70158;
    var v = 1.525;
    value = value < 0.5
      ? (Math.pow(2 * value, 2) * ((s * v + 1) * 2 * value - s * v)) / 2
      : (Math.pow(2 * value - 2, 2) * ((s * v + 1) * (value * 2 - 2) + s * v) + 2) / 2;
    return map(from === undefined ? 0 : from, to === undefined ? 1 : to, value);
  }

  /**
   * Interpolate a number through one or more time segments.
   * interpolate(t, [0, 0.5, 1], [a, b, c], VideoMotion.easeInOutCubic)
   */
  function interpolate(t, inputRange, outputRange, easing, options) {
    if (!Array.isArray(inputRange) || !Array.isArray(outputRange)) {
      throw new Error('VideoMotion.interpolate: inputRange/outputRange must be arrays');
    }
    if (inputRange.length < 2 || inputRange.length !== outputRange.length) {
      throw new Error('VideoMotion.interpolate: ranges need the same length >= 2');
    }
    var ease = typeof easing === 'function' ? easing : linear;
    var shouldClamp = !options || options.clamp !== false;
    if (shouldClamp) {
      t = clamp(t, inputRange[0], inputRange[inputRange.length - 1]);
    }
    var i = 0;
    while (i < inputRange.length - 2 && t >= inputRange[i + 1]) i++;
    var a = inputRange[i];
    var b = inputRange[i + 1];
    var progress = b === a ? 0 : (t - a) / (b - a);
    if (shouldClamp) progress = clamp(progress, 0, 1);
    return outputRange[i] + (outputRange[i + 1] - outputRange[i]) * ease(progress);
  }

  var Springs = {
    // Presets copied from Motion Canvas (MIT) — tuned for pleasant overshoot.
    Smooth: { mass: 0.16, stiffness: 15.35, damping: 1.88, initialVelocity: 0 },
    Plop: { mass: 0.2, stiffness: 20.0, damping: 0.68, initialVelocity: 0 },
    Bounce: { mass: 0.08, stiffness: 4.75, damping: 0.05, initialVelocity: 0 }
  };

  /**
   * Closed-form damped spring progress at time t (seconds), from 0 to 1.
   * Unlike a per-frame simulation, this is deterministic for any t.
   * Returns values that may overshoot 1 (intended for pop/scale animations).
   */
  function spring(t, config) {
    t = Number(t) || 0;
    if (t <= 0) return 0;
    config = config || Springs.Smooth;
    var mass = config.mass || 0.05;
    var stiffness = config.stiffness === undefined ? 10 : config.stiffness;
    var damping = config.damping === undefined ? 0.5 : config.damping;
    var v0 = config.initialVelocity || 0;
    if (mass <= 0 || stiffness < 0 || damping < 0) {
      throw new Error('VideoMotion.spring: mass must be > 0; stiffness/damping >= 0');
    }
    var omega0 = Math.sqrt(stiffness / mass);
    if (omega0 === 0) return 1;
    var zeta = damping / (2 * Math.sqrt(stiffness * mass));
    if (Math.abs(zeta - 1) < 1e-4) {
      return 1 + (-1 + (v0 - omega0) * t) * Math.exp(-omega0 * t);
    }
    if (zeta < 1) {
      var omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
      var alpha = zeta * omega0;
      var B = (v0 - alpha) / omegaD;
      return 1 + Math.exp(-alpha * t) * (-Math.cos(omegaD * t) + B * Math.sin(omegaD * t));
    }
    var alpha2 = zeta * omega0;
    var root = Math.sqrt(zeta * zeta - 1) * omega0;
    var r1 = -alpha2 + root;
    var r2 = -alpha2 - root;
    var c1 = (v0 + r2) / (r1 - r2);
    var c2 = -1 - c1;
    return 1 + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
  }

  var api = {
    map: map,
    clamp: clamp,
    lerp: lerp,
    interpolate: interpolate,
    spring: spring,
    Springs: Springs,
    linear: linear,
    easeInSine: easeInSine,
    easeOutSine: easeOutSine,
    easeInOutSine: easeInOutSine,
    easeInQuad: easeInQuad,
    easeOutQuad: easeOutQuad,
    easeInOutQuad: easeInOutQuad,
    easeInCubic: easeInCubic,
    easeOutCubic: easeOutCubic,
    easeInOutCubic: easeInOutCubic,
    easeInQuart: easeInQuart,
    easeOutQuart: easeOutQuart,
    easeInOutQuart: easeInOutQuart,
    easeInQuint: easeInQuint,
    easeOutQuint: easeOutQuint,
    easeInOutQuint: easeInOutQuint,
    easeInExpo: easeInExpo,
    easeOutExpo: easeOutExpo,
    easeInOutExpo: easeInOutExpo,
    easeInCirc: easeInCirc,
    easeOutCirc: easeOutCirc,
    easeInOutCirc: easeInOutCirc,
    easeInBack: easeInBack,
    easeOutBack: easeOutBack,
    easeInOutBack: easeInOutBack
  };

  global.VideoMotion = api;
})(typeof window !== 'undefined' ? window : globalThis);
