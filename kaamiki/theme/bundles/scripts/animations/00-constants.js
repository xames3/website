/*
Animations Script
=================

Author: Akshay Mestry <xa@mes3.dev>
Created on: 17 October 2026
Last updated on: 28 November 2026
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
    const BACKDROP_INTERVAL_MS = 7000;
    const BACKDROP_FADE_MS = 1000;
    const BACKDROP_EASE = 'cubic-bezier(0.42, 0, 0.58, 1)';
    const BACKDROP_ZOOM = [
        { transform: 'scale(0.9)' },
        { transform: 'scale(1)' },
    ];
    const BACKDROP_FADE = [{ opacity: 0 }, { opacity: 1 }];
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
    const ROLL_SPREAD_SHARE = 1;
    const ROLL_GLIDE_SHARE = 0.75;
    const ROLL_CLEAR_SHARE = 0.7;
    const ROLL_APPEAR_SHARE = 0.25;
    const ROLL_QUICK_SHARE = 0.3;
    const ROLL_OVERLAP_EM = 0.12;
    const ROLL_FRAME_MS = 1000 / 60;
    const ROLL_GLIDE_END_PX = 1.5;
    const ROLL_GLIDE_MIN_X = 2.5;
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
    const REVEAL_BUDGET_MS = 1600;
    const REVEAL_MIN_STEP_MS = 30;
    const ENTRANCE_AHEAD_MS = 1e9;
    const ENTRANCE_CAP_MS = 2000;
    const ENTRANCE_GATE = [
        'km-document--loading',
        'km-document--no-transitions',
    ];
    const TITLE_HEADING = '#km-content > section > h1';
    const TITLE_ORDER = [
        '.km-header',
        '.km-breadcrumbs',
        '.km-page__stamp',
        'h1',
        '.km-text--lead',
        '.km-byline',
    ];
    const ENTRANCE_FRAMES = {
        title: [{
            opacity: 0,
            filter: 'blur(var(--km-title-blur))',
            transform:
                'translateY(min(var(--km-title-rise), var(--km-title-reach)))',
        }, {
            opacity: 1,
            filter: 'blur(0)',
            transform: 'translateY(0)',
        }],
        rise: [{
            opacity: 0,
            transform:
                'translateY(min(var(--km-title-rise), var(--km-title-reach)))',
        }, {
            opacity: 1,
            transform: 'translateY(0)',
        }],
        block: [{
            opacity: 0,
            filter: 'blur(var(--km-reveal-blur))',
            transform: 'translateY(var(--km-reveal-rise))',
        }, {
            opacity: 1,
            filter: 'blur(0)',
            transform: 'translateY(0)',
        }],
        rail: [{
            transform: 'scaleY(0)',
            transformOrigin: 'top',
        }, {
            transform: 'scaleY(1)',
            transformOrigin: 'top',
        }],
    };
    const SPEECH_WORD_MS = 170;
    const SPEECH_CHAR_MS = 14;
    const SPEECH_COMMA_MS = 260;
    const SPEECH_STOP_MS = 480;
    const SPEECH_MAX_MS = 9000;
    const SPEECH_GAP_WORDS = 5;
    const SPEECH_FIX_WORDS = 3;
    const SOUND_ALIKES = new Map(Object.entries({
        'your': "you're", "you're": 'your', 'their': 'there', 'there': 'their',
        "they're": 'there', 'to': 'two', 'too': 'to', 'two': 'to',
        'for': 'four', 'four': 'for', 'no': 'know', 'know': 'no', 'knew': 'new',
        'new': 'knew', 'write': 'right', 'right': 'write', 'one': 'won',
        'won': 'one', 'would': 'wood', 'hear': 'here', 'here': 'hear',
        'by': 'buy', 'buy': 'by', 'be': 'bee', 'see': 'sea', 'sea': 'see',
        'son': 'sun', 'sun': 'son', 'whole': 'hole', 'hole': 'whole',
        'weak': 'week', 'week': 'weak', 'peace': 'piece', 'piece': 'peace',
        'break': 'brake', 'meat': 'meet', 'meet': 'meat', 'which': 'witch',
        'way': 'weigh', 'wait': 'weight', 'where': 'wear', 'wear': 'where',
        'weather': 'whether', 'whether': 'weather', 'hour': 'our',
        'our': 'hour', 'its': "it's", "it's": 'its', 'then': 'than',
        'than': 'then', 'of': 'off', 'off': 'of', 'are': 'our', 'were': 'where',
        "we're": 'were', 'said': 'set', 'man': 'men', 'men': 'man',
        'live': 'leave', 'leave': 'live', 'loved': 'lived', 'lived': 'loved',
        'if': 'is', 'is': 'if', 'me': 'be', 'like': 'light', 'life': 'live',
        'walk': 'work', 'work': 'walk', 'calm': 'come', 'storm': 'store',
        'form': 'from', 'from': 'form', 'through': 'threw', 'threw': 'through',
        'teach': 'each', 'learn': 'earn', 'master': 'muster', 'want': "won't",
        'something': 'some thing', 'someone': 'some one', 'will': 'well',
        'well': 'will', 'mind': 'mine', 'mine': 'mind', 'told': 'toll',
        'feel': 'fill', 'dream': 'cream', 'time': 'thyme',
        'forward': 'foreword', 'moving': 'mooing',
    }));

