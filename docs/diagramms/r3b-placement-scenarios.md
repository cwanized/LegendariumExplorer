# R3B Placement Scenarios

These diagrams illustrate the current placement discussion. They are conceptual, not yet normative FRS rules.

## 1. Sibling Cohort and Reserved Partner Footprints

Children with the same biological parent set form one sibling cohort. Each child's reserved footprint includes its descendant branch and every visible spouse or projection slot required by that branch. The complete footprints are packed before final coordinates are assigned.

```mermaid
flowchart TB
    parents["One biological parent set"]

    subgraph cohortGroup["Same-generation sibling cohort"]
        direction LR
        branchA["Child A + descendant footprint"]
        branchB["Child B + descendant footprint"]
        branchC["Child C + descendant footprint"]
    end

    parents --> branchA
    parents --> branchB
    parents --> branchC
    branchA -. "reserved local spouse / projection slot" .-> slotA["Visible partner slot"]
    branchB -. "reserved local spouse / projection slot" .-> slotB["Visible partner slot"]

    plan["Measure complete footprints"] --> pack["Pack sibling footprints as a cohort"]
    pack --> assign["Assign final coordinates once"]
    assign --> validate["Validate; do not repair by shifting"]
```

## 2. First Cousins on One Generation Row

When the parents of two sibling cohorts are biological siblings, their children are first cousins. The child cohorts remain distinct sibling blocks, share a generation row, and receive a larger gap between their reserved block boundaries.

```mermaid
flowchart TB
    grandparent["Shared biological parent"]
    parentA["Parent A"]
    parentB["Parent B"]
    grandparent --> parentA
    grandparent --> parentB

    subgraph row["Same generation row"]
        direction LR
        subgraph cohortA["Sibling cohort A"]
            direction LR
            a1["Child A1"] --- a2["Child A2"]
        end
        gap["Cousin gap\n(relative to tile size)"]
        subgraph cohortB["Sibling cohort B"]
            direction LR
            b1["Child B1"] --- b2["Child B2"]
        end
        cohortA --- gap --- cohortB
    end

    parentA --> a1
    parentA --> a2
    parentB --> b1
    parentB --> b2
```

## 3. First Cousins Through Half-Sibling Parents

A shared biological parent is sufficient for the parents to be siblings for this placement rule. Their children are therefore first cousins, while each child cohort is still keyed by its own exact parent set.

```mermaid
flowchart TB
    shared["Shared biological parent"] --> parentA["Parent A"]
    shared --> parentB["Parent B"]
    otherA["Other parent A"] --> parentA
    otherB["Other parent B"] --> parentB

    parentA --> childA["Child cohort A"]
    parentB --> childB["Child cohort B"]

    childA -. "first cousins" .- childB
    note["The two parent families are distinct sibling cohorts;\ntheir children are first cousins."]
```

## 4. Overlapping Cousin Relationships Are Not Transitive

If A and B share a biological parent, and B and C share another biological parent, the children of A/B and B/C are first cousins. The children of A/C are not first cousins by those relationships. Do not merge all three families into one transitive cousin group.

```mermaid
flowchart TB
    sharedAB["Shared parent AB"] --> parentA["Parent A"]
    sharedAB --> parentB["Parent B"]
    sharedBC["Shared parent BC"] --> parentB
    sharedBC --> parentC["Parent C"]

    parentA --> childrenA["Children of A"]
    parentB --> childrenB1["Children of B · family 1"]
    parentB --> childrenB2["Children of B · family 2"]
    parentC --> childrenC["Children of C"]

    childrenA -. "first cousins" .- childrenB1
    childrenB2 -. "first cousins" .- childrenC
    childrenA -.-|not first cousins| childrenC
```

## Placement Assertions to Validate

- Every sibling cohort is defined by the same exact biological parent set and stays contiguous on its generation row.
- A branch footprint includes every visible canonical partner and projection slot needed by that branch before sibling spacing is calculated.
- First-cousin relationships are based on the parents sharing at least one biological parent; cousin families are on the same generation row.
- Cousin relationships are direct, not transitively merged. A one-child family still participates.
- Spacing is measured between complete reserved footprint bounds and scales with the rendered tile dimensions.
- Final placement is deterministic. A validation pass may report a violated invariant but does not move nodes or slots to hide it.
