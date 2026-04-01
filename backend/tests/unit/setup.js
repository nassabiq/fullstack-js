"use strict";
// Jest mock setup
jest.mock('@/infrastructure/database/connection', () => ({
    pool: {
        query: jest.fn(),
        connect: jest.fn(),
        end: jest.fn(),
    },
}));
