# V22.1 geometry review

The current V22 draft uses the full main field. See [stair fit](v22-stair-fit.md) before deciding on cuts. The existing sleeper stock table and site assumptions remain provisional. V21 stays on Pages.

From projects/patio-pavers/versions/v22 run:

```sh
node check.cjs 5
blender -b ../v21/Patio-Model21.blend --python-exit-code 1 --python sync.py
```

The first command checks the embedded geometry and writes mesh.json. The second regenerates Patio-Model22.blend from the original scene and the verified vertices. Remove the temporary mesh.json afterwards. The Blender import covers paving, bedding, aggregate, sleepers and bed adjustments. Decorative planting and the house remain from V21.

Using concrete A as zero, the 5,500 × 3,060 mm field drops 110 mm right and 61.2 mm towards the path. At the house corner the finished plane is +135.2 mm and the compacted surface is +75.2 mm. At the opposite corner these are −36 mm and −96 mm. With the beam at +140 mm, compacted readings are 64.8 and 236 mm.

Checks cover 53 pavers, all layer interfaces, pairwise clearances, 16 timbers, the 600 mm landing opening and 675 mm T. These mathematical checks do not establish actual stair clearances. Review the draft before proceeding with measurement changes.
