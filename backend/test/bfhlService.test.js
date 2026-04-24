const test = require("node:test");
const assert = require("node:assert/strict");

const { processHierarchies } = require("../src/bfhlService");

const identity = {
  userId: "johndoe_17091999",
  emailId: "john@college.edu",
  collegeRollNumber: "21CS1001"
};

test("processes mixed input according to challenge rules", () => {
  const input = [
    "A->B", "A->C", "B->D", "C->E", "E->F",
    "X->Y", "Y->Z", "Z->X",
    "P->Q", "Q->R",
    "G->H", "G->H", "G->I",
    "hello", "1->2", "A->"
  ];

  const response = processHierarchies(input, identity);

  assert.equal(response.invalid_entries.length, 3);
  assert.deepEqual(response.duplicate_edges, ["G->H"]);
  assert.equal(response.summary.total_trees, 3);
  assert.equal(response.summary.total_cycles, 1);
  assert.equal(response.summary.largest_tree_root, "A");

  const cycleHierarchy = response.hierarchies.find((item) => item.root === "X");
  assert.ok(cycleHierarchy);
  assert.equal(cycleHierarchy.has_cycle, true);
  assert.deepEqual(cycleHierarchy.tree, {});
});

test("silently discards later parent edges for same child", () => {
  const response = processHierarchies(["A->D", "B->D", "D->E"], identity);

  assert.deepEqual(response.duplicate_edges, []);
  assert.equal(response.summary.total_trees, 1);
  assert.equal(response.hierarchies[0].root, "A");
  assert.deepEqual(response.hierarchies[0].tree, {
    A: {
      D: {
        E: {}
      }
    }
  });
});

test("rejects non-array data payload", () => {
  assert.throws(
    () => processHierarchies("A->B", identity),
    /must be an array/
  );
});
