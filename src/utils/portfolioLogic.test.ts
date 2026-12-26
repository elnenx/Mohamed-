import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateLexEndpoint,
  composeContactMessage,
  computeWordRevealOpacity,
  getActiveSectionFromOffsets,
  computeBackgroundKeyAlpha,
  computeChromaGreenKeyPixel,
  computeWorkPortalState,
} from './portfolioLogic';
import { LEX_ENDPOINTS, PROFILE } from '../data/portfolioData';

test('LEX RBAC evaluates public, role-matched, unauthorized, and forbidden endpoints accurately', () => {
  const browse = LEX_ENDPOINTS[0]; // public GET /api/lawyer
  const sendCase = LEX_ENDPOINTS[1]; // Customer only
  const lawyerInbox = LEX_ENDPOINTS[2]; // Lawyer only
  const approveLawyer = LEX_ENDPOINTS[5]; // Admin only

  assert.deepEqual(evaluateLexEndpoint(browse, 'No token'), {
    status: 200,
    label: 'Allowed',
    allowed: true,
  });

  assert.deepEqual(evaluateLexEndpoint(sendCase, 'No token'), {
    status: 401,
    label: 'No token',
    allowed: false,
  });

  assert.deepEqual(evaluateLexEndpoint(sendCase, 'Customer'), {
    status: 200,
    label: 'Allowed',
    allowed: true,
  });

  assert.deepEqual(evaluateLexEndpoint(sendCase, 'Lawyer'), {
    status: 403,
    label: 'Not your role',
    allowed: false,
  });

  assert.deepEqual(evaluateLexEndpoint(lawyerInbox, 'Lawyer'), {
    status: 200,
    label: 'Allowed',
    allowed: true,
  });

  assert.deepEqual(evaluateLexEndpoint(approveLawyer, 'Admin'), {
    status: 200,
    label: 'Allowed',
    allowed: true,
  });

  assert.deepEqual(evaluateLexEndpoint(approveLawyer, 'Customer'), {
    status: 403,
    label: 'Not your role',
    allowed: false,
  });
});

test('Contact composer rejects blank name and builds valid WhatsApp and mailto links when filled', () => {
  const invalid = composeContactMessage(
    { name: '   ', projectType: 'a website', timeline: 'within a month', notes: '' },
    PROFILE
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error && invalid.error.length > 0);

  const valid = composeContactMessage(
    {
      name: 'Sara',
      projectType: 'a full-stack web app',
      timeline: 'within 2 weeks',
      notes: 'Need React + .NET dashboard.',
    },
    PROFILE
  );
  assert.equal(valid.valid, true);
  assert.ok(valid.message.includes("Hi Mohamed, I'm Sara."));
  assert.ok(valid.message.includes('a full-stack web app within 2 weeks.'));
  assert.ok(valid.message.includes('Need React + .NET dashboard.'));
  assert.ok(valid.whatsappUrl.startsWith(`https://wa.me/${PROFILE.whatsappNumber}?text=`));
  assert.ok(valid.mailtoUrl.startsWith(`mailto:${PROFILE.email}?subject=`));
});

test('Word reveal opacity smoothly transitions from 0.2 to 1.0 across scroll progress', () => {
  assert.equal(computeWordRevealOpacity(0, 10, 0), 0.2);
  assert.equal(computeWordRevealOpacity(9, 10, 1), 1);
  const midFirst = computeWordRevealOpacity(0, 10, 0.3);
  const midLast = computeWordRevealOpacity(9, 10, 0.3);
  assert.ok(midFirst > midLast);
  assert.ok(midFirst <= 1 && midLast >= 0.2);
});

test('Scrollspy picks active section based on offsets', () => {
  const offsets = [
    { id: 'hero' as const, top: 0 },
    { id: 'about' as const, top: 900 },
    { id: 'skills' as const, top: 1800 },
    { id: 'work' as const, top: 3200 },
    { id: 'education' as const, top: 5800 },
  ];

  assert.equal(getActiveSectionFromOffsets(0, offsets), 'hero');
  assert.equal(getActiveSectionFromOffsets(800, offsets), 'about');
  assert.equal(getActiveSectionFromOffsets(1700, offsets), 'skills');
  assert.equal(getActiveSectionFromOffsets(3400, offsets), 'work');
  assert.equal(getActiveSectionFromOffsets(6000, offsets), 'education');
});

test('Background alpha key removes pure white while preserving dark clothing and warm skin tones', () => {
  assert.equal(computeBackgroundKeyAlpha(255, 255, 255), 0);
  assert.equal(computeBackgroundKeyAlpha(248, 248, 250), 0);
  assert.equal(computeBackgroundKeyAlpha(22, 22, 24), 255); // black shirt
  assert.equal(computeBackgroundKeyAlpha(226, 178, 148), 255); // warm skin highlight
});

test('Chroma-key green matte removes neon green cleanly while preserving white t-shirt, blue logo, skin, and hair', () => {
  assert.equal(computeChromaGreenKeyPixel(0, 255, 0).alpha, 0);
  assert.equal(computeChromaGreenKeyPixel(18, 238, 12).alpha, 0);
  assert.equal(computeChromaGreenKeyPixel(228, 226, 221).alpha, 255); // white t-shirt
  assert.equal(computeChromaGreenKeyPixel(12, 92, 178).alpha, 255); // blue chest logo
  assert.equal(computeChromaGreenKeyPixel(182, 132, 102).alpha, 255); // skin
  const fringe = computeChromaGreenKeyPixel(30, 72, 28); // soft hair edge
  assert.ok(fringe.alpha > 0 && fringe.alpha < 255);
  assert.ok(fringe.g <= 34); // green spill suppressed
});

test('WORK portal holds steady on arrival and smoothly zooms on continued scroll', () => {
  const onArrive = computeWorkPortalState(0);
  const stillHolding = computeWorkPortalState(0.3);
  assert.deepEqual(onArrive, {
    phase: 'steady',
    scale: 1,
    textOpacity: 1,
    overlayOpacity: 0,
  });
  assert.equal(stillHolding.phase, 'steady');
  assert.equal(stillHolding.scale, 1);

  const midZoom = computeWorkPortalState(0.7);
  assert.equal(midZoom.phase, 'animating');
  assert.ok(midZoom.scale > 2 && midZoom.scale < 8);
  assert.equal(midZoom.textOpacity, 1);

  const endZoom = computeWorkPortalState(1);
  assert.equal(endZoom.phase, 'animating');
  assert.ok(endZoom.scale >= 10);
  assert.equal(endZoom.textOpacity, 0);
  assert.equal(endZoom.overlayOpacity, 1);
});
