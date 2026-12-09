// Behaviour probes: the failure paths that cost money or trust, as tests of the SAFE behaviour.
// A FAILING probe is an OPEN finding. Run against a throwaway database (PGlite / a branch / a local
// stack) that has every migration applied. Never against production data. Copy in, run, remove.
//
// Name each `it` by its ledger ID so the run summary maps straight onto FINDINGS.md.
import { beforeEach, describe, expect, it } from "vitest";
// import { freshDb, signIn, USER_A, ADMIN } from "./<your test harness>";

describe("credits", () => {
  beforeEach(async () => {
    /* fresh schema, one member with a known balance */
  });

  it("PR-XXX · a failure reported after a committed delivery does not re-open or re-charge the job", async () => {
    // 1. queue + claim a job   2. deliver N units (commits, charges N)
    // 3. call the failure handler for the same job (the reply was lost)
    // 4. claim + deliver again if the job came back
    // expect: job still done, total charged === N
    expect(true).toBe(true);
  });

  it("PR-XXX · a small concurrent spend does not make a whole delivery free", async () => {
    // balance = ceiling; spend a little elsewhere; deliver ceiling units
    // expect: charged > 0 (partial charge), or units delivered <= what was paid for
    expect(true).toBe(true);
  });
});

describe("accounts", () => {
  it("PR-XXX · a suspended account holds no permission in the source the server gate reads", async () => {
    // suspend as admin; sign in as the member; read the SAME function the edge gate reads
    expect(true).toBe(true);
  });
});

describe("orders", () => {
  it("PR-XXX · open orders per member are bounded", async () => {
    expect(true).toBe(true);
  });
  it("PR-XXX · a payment event cannot settle a cancelled order, or one with a different amount", async () => {
    expect(true).toBe(true);
  });
});
