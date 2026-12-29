# R3B Render Variants

These Mermaid diagrams show what a tree could look like after placement: person tiles, biological parent-child connectors, marriage context, and visible spacing between family groups. Marriage pairs are explicitly connected side by side. The diagrams are schematic, not pixel-accurate; Mermaid controls its own layout, so horizontal distances are illustrative only.

## Variant 1: Siblings with a Projected Partner in One Branch

The three children share the same biological parents and read as one sibling row. The middle sibling's spouse context is shown as a projection tile inside that branch's reserved footprint. Their children continue below the visible pair.

```mermaid
flowchart TB
    subgraph generation0["Generation 0"]
        direction LR
        parentA["Parent A"]
        parentB["Parent B"]
        parentA ---|"marriage"| parentB
    end

    subgraph generation1["Generation 1 · siblings"]
        direction LR
        siblingA["Sibling A"]
        subgraph middleBranch["Sibling B branch footprint"]
            direction LR
            siblingB["Sibling B · canonical"]
            spouseProjection["Spouse B · projection"]
            siblingB -. "marriage / projection" .- spouseProjection
        end
        siblingC["Sibling C"]
    end

    subgraph generation2["Generation 2"]
        direction LR
        nieceA["Child of A"]
        nephewB1["Child of B · 1"]
        nephewB2["Child of B · 2"]
        nieceC["Child of C"]
    end

    parentA --> siblingA
    parentB --> siblingA
    parentA --> siblingB
    parentB --> siblingB
    parentA --> siblingC
    parentB --> siblingC

    siblingA --> nieceA
    siblingB --> nephewB1
    spouseProjection --> nephewB1
    siblingB --> nephewB2
    spouseProjection --> nephewB2
    siblingC --> nieceC
```

## Variant 2: Parentless Partner Rendered as a Real Tile

When the partner has no biological lineage to continue in the current tree, the local exception can use two real tiles. The sibling cohort remains clear, and the partner tile still consumes space inside its sibling branch rather than overlapping a neighboring sibling.

```mermaid
flowchart TB
    root["Biological parent pair"]

    subgraph siblingRow["Same-generation sibling row"]
        direction LR
        siblingA["Sibling A"]
        subgraph localPair["Sibling B branch footprint"]
            direction LR
            siblingB["Sibling B · real"]
            partnerB["Partner B · real"]
            siblingB ---|"marriage"| partnerB
        end
        siblingC["Sibling C"]
    end

    childB["Child of B + Partner B"]

    root --> siblingA
    root --> siblingB
    root --> siblingC
    siblingB --> childB
    partnerB --> childB
```

## Variant 3: First Cousins as Two Separated Sibling Rows

The parents in Generation 1 are siblings. Their children share Generation 2, but remain in two compact sibling cohorts with a visible gap between the full family blocks. The gap is not a person or a relationship edge.

```mermaid
flowchart TB
    grandparent["Shared biological parent"]

    subgraph generation1["Generation 1 · siblings"]
        direction LR
        parentA["Parent A"]
        parentB["Parent B"]
    end

    subgraph generation2["Generation 2 · first cousins"]
        direction LR
        subgraph familyA["Sibling cohort A"]
            direction LR
            childA1["A1"]
            childA2["A2"]
        end
        cousinGap["Reserved cousin spacing"]
        subgraph familyB["Sibling cohort B"]
            direction LR
            childB1["B1"]
            childB2["B2"]
        end
    end

    grandparent --> parentA
    grandparent --> parentB
    parentA --> childA1
    parentA --> childA2
    parentB --> childB1
    parentB --> childB2
```

## Reading the Render Sketches

- Solid arrows show biological parent-to-child structure.
- Dashed arrows show a projected marriage context; the projection is not a new person.
- A plain marriage line between two real tiles shows a local real-plus-real exception.
- Generation labels describe rows; sibling cohorts are distinct from cousin spacing between cohorts.
- The reserved branch footprint includes all visible partner tiles and descendant branches before horizontal placement is finalized.
