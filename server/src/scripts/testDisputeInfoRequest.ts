import assert from 'node:assert/strict';
import { Types } from 'mongoose';
import { authorizeRoles, type AuthenticatedRequest } from '../middleware/auth.middleware';
import { DisputeInfoRequest } from '../models/DisputeInfoRequest';

// 1. Model validation tests
const validDoc = new DisputeInfoRequest({
  dispute: new Types.ObjectId(),
  requestedBy: new Types.ObjectId(),
  message: 'Please provide the signed milestone delivery receipt.',
});
assert.equal(validDoc.validateSync(), undefined, 'Valid DisputeInfoRequest should pass validation');

const emptyMsgDoc = new DisputeInfoRequest({
  dispute: new Types.ObjectId(),
  requestedBy: new Types.ObjectId(),
  message: '   ',
});
const emptyErr = emptyMsgDoc.validateSync();
assert.ok(emptyErr?.errors?.message, 'Empty/whitespace message should fail validation');

// 2. Authorization middleware tests
const guard = authorizeRoles('Support', 'Admin');

function runGuard(role?: 'Support' | 'Admin' | 'Client' | 'Freelancer') {
  let statusCode = 200;
  let nextCalled = false;
  const req = {
    user: role ? { sub: 'user-1', role, email: 'u@example.com', name: 'User' } : undefined,
  } as unknown as AuthenticatedRequest;
  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json() {
      return this;
    },
  } as unknown as Parameters<typeof guard>[1];

  guard(req, res, () => {
    nextCalled = true;
  });

  return { statusCode, nextCalled };
}

assert.deepEqual(runGuard('Support'), { statusCode: 200, nextCalled: true });
assert.deepEqual(runGuard('Admin'), { statusCode: 200, nextCalled: true });
assert.deepEqual(runGuard('Client'), { statusCode: 403, nextCalled: false });
assert.deepEqual(runGuard('Freelancer'), { statusCode: 403, nextCalled: false });
assert.deepEqual(runGuard(undefined), { statusCode: 401, nextCalled: false });

console.log('All DisputeInfoRequest validation and authorization tests passed.');
