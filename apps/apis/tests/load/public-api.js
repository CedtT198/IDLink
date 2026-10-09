import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const PROFILE = (__ENV.PROFILE || 'smoke').toLowerCase();
const errorRate = new Rate('http_errors');
const apiDuration = new Trend('api_duration', true);

const profiles = {
  smoke: {
    vus: 1,
    duration: '30s',
    thresholds: {
      http_errors: ['rate<0.01'],
      http_req_duration: ['p(95)<1000'],
    },
  },
  baseline: {
    stages: [
      { duration: '30s', target: 5 },
      { duration: '2m', target: 5 },
      { duration: '30s', target: 0 },
    ],
    thresholds: {
      http_errors: ['rate<0.01'],
      http_req_duration: ['p(95)<750'],
    },
  },
  stress: {
    stages: [
      { duration: '30s', target: 10 },
      { duration: '1m', target: 25 },
      { duration: '1m', target: 50 },
      { duration: '1m', target: 75 },
      { duration: '30s', target: 0 },
    ],
    thresholds: {
      http_errors: ['rate<0.05'],
      http_req_duration: ['p(95)<1500'],
    },
  },
};

if (!profiles[PROFILE]) {
  throw new Error(`Unknown PROFILE "${PROFILE}". Use smoke, baseline, or stress.`);
}

export const options = {
  ...profiles[PROFILE],
  userAgent: 'IDLink-k6-load-test/1.0',
};

const endpoints = [
  { path: '/external-providers', expectedStatus: 200, name: 'External provider list' },
  { path: '/subscription/catalog', expectedStatus: 200, name: 'Subscription catalog' },
];

export default function () {
  for (const endpoint of endpoints) {
    const response = http.get(`${BASE_URL}${endpoint.path}`, {
      tags: { endpoint: endpoint.path, profile: PROFILE },
      timeout: '10s',
    });

    const passed = check(response, {
      [`${endpoint.name} returns ${endpoint.expectedStatus}`]: (r) => r.status === endpoint.expectedStatus,
    });

    errorRate.add(!passed);
    apiDuration.add(response.timings.duration, { endpoint: endpoint.path });
  }

  sleep(1);
}
