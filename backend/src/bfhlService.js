function normalizeInputEntry(entry) {
  if (typeof entry !== "string") {
    return { valid: false, normalized: String(entry ?? "") };
  }

  const normalized = entry.trim();
  if (normalized.length === 0) {
    return { valid: false, normalized };
  }

  if (!/^[A-Z]->[A-Z]$/.test(normalized)) {
    return { valid: false, normalized };
  }

  const [parent, child] = normalized.split("->");
  if (parent === child) {
    return { valid: false, normalized };
  }

  return { valid: true, normalized, parent, child };
}

function detectCycle(componentNodes, childrenMap) {
  const colors = new Map();

  for (const node of componentNodes) {
    colors.set(node, 0);
  }

  function visit(node) {
    colors.set(node, 1);

    const children = childrenMap.get(node) || [];
    for (const child of children) {
      if (!colors.has(child)) {
        continue;
      }

      const color = colors.get(child);
      if (color === 1) {
        return true;
      }

      if (color === 0 && visit(child)) {
        return true;
      }
    }

    colors.set(node, 2);
    return false;
  }

  for (const node of componentNodes) {
    if (colors.get(node) === 0 && visit(node)) {
      return true;
    }
  }

  return false;
}

function buildTree(root, childrenMap) {
  function buildChildren(node) {
    const childrenObj = {};
    const children = childrenMap.get(node) || [];

    for (const child of children) {
      childrenObj[child] = buildChildren(child);
    }

    return childrenObj;
  }

  return { [root]: buildChildren(root) };
}

function getDepth(root, childrenMap) {
  function depth(node) {
    const children = childrenMap.get(node) || [];
    if (children.length === 0) {
      return 1;
    }

    let maxChildDepth = 0;
    for (const child of children) {
      maxChildDepth = Math.max(maxChildDepth, depth(child));
    }

    return 1 + maxChildDepth;
  }

  return depth(root);
}

function findConnectedComponents(nodesInOrder, undirectedMap) {
  const visited = new Set();
  const components = [];

  for (const node of nodesInOrder) {
    if (visited.has(node)) {
      continue;
    }

    const stack = [node];
    const component = [];
    visited.add(node);

    while (stack.length > 0) {
      const current = stack.pop();
      component.push(current);

      const neighbors = undirectedMap.get(current) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          stack.push(neighbor);
        }
      }
    }

    components.push(component);
  }

  return components;
}

function processHierarchies(data, identity) {
  if (!Array.isArray(data)) {
    const error = new Error("'data' must be an array of strings.");
    error.statusCode = 400;
    throw error;
  }

  const invalidEntries = [];
  const duplicateEdges = [];
  const duplicateEdgeSet = new Set();
  const seenValidEdges = new Set();

  const parentOf = new Map();
  const acceptedEdges = [];

  for (const entry of data) {
    const parsed = normalizeInputEntry(entry);

    if (!parsed.valid) {
      invalidEntries.push(parsed.normalized);
      continue;
    }

    const edge = parsed.normalized;
    if (seenValidEdges.has(edge)) {
      if (!duplicateEdgeSet.has(edge)) {
        duplicateEdgeSet.add(edge);
        duplicateEdges.push(edge);
      }
      continue;
    }
    seenValidEdges.add(edge);

    if (parentOf.has(parsed.child)) {
      continue;
    }

    parentOf.set(parsed.child, parsed.parent);
    acceptedEdges.push({
      edge,
      parent: parsed.parent,
      child: parsed.child
    });
  }

  const childrenMap = new Map();
  const indegree = new Map();
  const undirectedMap = new Map();
  const nodesInOrder = [];
  const nodeSet = new Set();

  function registerNode(node) {
    if (!nodeSet.has(node)) {
      nodeSet.add(node);
      nodesInOrder.push(node);
    }

    if (!childrenMap.has(node)) {
      childrenMap.set(node, []);
    }
    if (!undirectedMap.has(node)) {
      undirectedMap.set(node, []);
    }
    if (!indegree.has(node)) {
      indegree.set(node, 0);
    }
  }

  for (const { parent, child } of acceptedEdges) {
    registerNode(parent);
    registerNode(child);

    childrenMap.get(parent).push(child);
    indegree.set(child, (indegree.get(child) || 0) + 1);

    undirectedMap.get(parent).push(child);
    undirectedMap.get(child).push(parent);
  }

  const components = findConnectedComponents(nodesInOrder, undirectedMap);

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = "";
  let largestTreeDepth = 0;

  for (const componentNodes of components) {
    const componentSet = new Set(componentNodes);

    const roots = componentNodes
      .filter((node) => (indegree.get(node) || 0) === 0)
      .sort();

    const root = roots.length > 0
      ? roots[0]
      : [...componentNodes].sort()[0];

    const hasCycle = detectCycle(componentSet, childrenMap);
    if (hasCycle) {
      totalCycles += 1;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      continue;
    }

    const tree = buildTree(root, childrenMap);
    const depth = getDepth(root, childrenMap);

    totalTrees += 1;
    if (
      depth > largestTreeDepth ||
      (depth === largestTreeDepth && (largestTreeRoot === "" || root < largestTreeRoot))
    ) {
      largestTreeDepth = depth;
      largestTreeRoot = root;
    }

    hierarchies.push({
      root,
      tree,
      depth
    });
  }

  return {
    user_id: identity.userId,
    email_id: identity.emailId,
    college_roll_number: identity.collegeRollNumber,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot
    }
  };
}

module.exports = {
  processHierarchies
};
