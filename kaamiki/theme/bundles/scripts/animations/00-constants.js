/*
Animations Script
=================

Author: Akshay Mestry <xa@mes3.dev>
Created on: 17 October 2026
Last updated on: 04 December 2026
*/

(() => {
    'use strict';

    const {
        Moment,
        TIMING,
        attempt,
        clamp,
        decodeId,
        entrance,
        fetchJson,
        getCssVar,
        glideTo,
        headerHeight,
        holdPlace,
        isModifiedClick,
        motion: engine,
        onScroll,
        onVisible,
        prefersReducedMotion,
        prefersStill,
        rafThrottle,
        say,
        settleHash,
        whenRoot,
    } = window.Kaamiki;
    const root = document.documentElement;

    const CLAMP_SLACK_PX = 48;
    const CLAMP_MIN_PX = 320;
    const CLAMP_MIN_SCREEN_PX = 480;
    const PLACE_BLOCKS = 'section > :not(section)';
    const PLACE_SETTLE_MS = 500;
    const PLACE_SAVE_MS = 150;
    const HIGHLIGHT_WAIT_MS = 2000;
    const BACKDROP_RISE_MS = 800;
    const BACKDROP_LEND_MS = 1200;
    const BACKDROP_REST_MS = 300;
    const BACKDROP_BLEND = 'cubic-bezier(0.25, 0.1, 0.25, 1)';
    const BACKDROP_FADE = [{ opacity: 0 }, { opacity: 1 }];
    const NOTFOUND_RISE = 'km-notfound-rise';
    const NOTFOUND_HOLD_MS = 1000;
    const NOTFOUND_SWEEP_MS = 2400;
    const NOTFOUND_LAG_MS = 500;
    const NOTFOUND_EASE = 'cubic-bezier(0.37, 0, 0.63, 1)';
    const NOTFOUND_FOCUS_SHARE = 0.8;
    const NOTFOUND_BLUR_SHARE = 1 / 40;
    const NOTFOUND_BAND = [38, 62];
    const HIDDEN_PARTS = '.km-tabs__panel:not(.km-tabs__panel--current), '
        + 'details.km-accordion:not([open])';
    const CLAMP_ACCORDION_MIN_PX = 80;
    const TYPEWRITE_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    const TYPEWRITE_SLIP = 0.03;
    const TYPEWRITE_SOLID_MS = 350;
    const TICKER_CELLS = 11;
    const TICKER_BLUR_PX = 2;
    const SWEEP_OUT_END = 0.7;
    const SWEEP_IN_START = 0.4;
    const SWEEP_RESIZE_LAG_SHARE = 0.25;
    const SWEEP_RESIZE_SHARE = 0.5;
    const ROLL_GLIDE_SHARE = 0.75;
    const ROLL_APPEAR_SHARE = 0.25;
    const ROLL_QUICK_SHARE = 0.3;
    const ROLL_OVERLAP_EM = 0.12;
    const ROLL_FRAME_MS = 1000 / 60;
    const ROLL_GLIDE_END_PX = 1.5;
    const ROLL_GLIDE_MIN_X = 2.5;
    const ROLL_EASE = 'cubic-bezier(0.42, 0, 1, 1)';
    const ROLL_SHIFT_EASE = 'cubic-bezier(0.8, 0, 0.4, 1)';
    const ROLL_BLUR_LINE = 0.12;
    const ROLL_WHOLE = new RegExp(
        '[\\p{Script=Arabic}\\p{Script=Syriac}\\p{Script=Mongolian}'
        + '\\p{Script=Nko}\\p{Script=Devanagari}\\p{Script=Bengali}'
        + '\\p{Script=Gurmukhi}\\p{Script=Gujarati}\\p{Script=Oriya}'
        + '\\p{Script=Tamil}\\p{Script=Telugu}\\p{Script=Kannada}'
        + '\\p{Script=Malayalam}\\p{Script=Sinhala}\\p{Script=Thai}'
        + '\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}'
        + '\\p{Script=Tibetan}]',
        'u',
    );
    const ROLL_PARTS = typeof Intl.Segmenter === 'function'
        ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
        : null;
    const ENTRANCE_AHEAD_MS = 1e9;
    const ENTRANCE_CAP_MS = 2000;
    const ENTRANCE_REVEAL_MARGIN = '0px 0px 10% 0px';
    const ENTRANCE_GATE = [
        'km-document--loading',
        'km-document--no-transitions',
    ];
    const TITLE_HEADING = '#km-content > section > h1';
    const TITLE_CRUMBS = '.km-breadcrumbs:not(.km-breadcrumbs--empty)';
    const ENTRANCE_EASE = 'cubic-bezier(0.22, 0.42, 0.62, 1)';
    const ENTRANCE_FOCUS = [[{
        opacity: 0,
    }, {
        opacity: 1,
    }], [{
        filter: 'blur(var(--km-focus-blur))',
        composite: 'add',
    }, {
        filter: 'blur(0)',
        composite: 'add',
    }]];
    const ENTRANCE_FRAMES = {
        title: ENTRANCE_FOCUS,
        block: ENTRANCE_FOCUS,
        rail: [[{
            transform: 'scaleY(0)',
            transformOrigin: 'top',
        }, {
            transform: 'scaleY(1)',
            transformOrigin: 'top',
        }]],
    };

