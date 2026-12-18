# SWSE Forge storage bloat — safe reclaim plan (2026-12-16)

Offline investigation only. No live Forge access, browser task, import, deletion,
or package change was made for this plan. Public Forge/Foundry documentation was
checked; undocumented Forge behaviour is labelled unknown, not assumed.

## What is actually known

- Parent-supplied Forge audit, 2026-12-16 14:38 EST: installed `swse`
  v14test37 displayed **808.58 MB**; Game Data **2.43/3.00 GB**; Assets
  16.85/20.00 GB. Dec 12 `swse` had displayed 35.84 MB. These live figures were
  not re-verified offline.
- Local test50 measured again for this plan: ZIP **116,678,593 bytes**, 899
  entries, **204,997,313 bytes unpacked**. Test41 notes measured `packs/` at
  200,824,442 bytes (97.97% of that tree); 21 `units-cl-*` packs were
  184,127,707 bytes (89.82%), vehicles 7,606,783, and everything non-pack only
  4,170,234 bytes. Packs have been unchanged through test50.
- The big unit/vehicle packs contain several roughly 2.12–2.14 MB LevelDB
  `.ldb` segments and high-sequence manifests. That shape is *consistent with*
  uncompacted LevelDB history, but the databases have not been opened and
  compaction headroom is unproved. The content could legitimately be large.
- There are therefore two separate questions:
  1. Why does Forge display 808.58 MB for a roughly 205 MB unpacked package?
  2. Can the local 205 MB package itself be made materially smaller without
     losing a document?
- Accumulation on repeated import is a hypothesis from the figures, not a proved
  Forge mechanism. Public Forge docs found for this plan do not say whether an
  Import Wizard package update replaces, merges, or retains old compendium
  files, what the Data Storage line includes, or whether Save Points count in
  that line. Do not test-import to find out.
- Mos Eisley runs on Ryan/Lubriderm's separate Forge server, per Matt's records,
  so a change confined to Matt's Forge account should not be a change to that
  server. It must still never be entered or used as the test target.
- Matt's existing Star Wars world and the disposable SWSE test world depend on
  the `swse` system on Matt's account. Local test37 and test50 ZIPs both exist,
  but a local ZIP is not proof that any live, in-system compendium edits (if any
  were ever made on Forge) are captured.

## What public documentation establishes

- The Forge says custom systems/modules/worlds use the Data Library, compendiums
  use user storage, Data Library deletion is irreversible, and restoration is
  only by re-downloading/installing an existing package or from a backup. It
  recommends backing up personal content before deletion:
  https://forums.forge-vtt.com/t/managing-storage-on-the-forge-your-asset-and-data-library/15307
- The Forge deletion guide likewise warns deleted content cannot be retrieved
  and recommends backups first:
  https://forums.forge-vtt.com/t/how-to-delete-content-from-your-data-storage/5515
- Forge Save Points back up worlds only; the public guide says they do not back
  up the Assets Library or shared compendiums:
  https://forums.forge-vtt.com/t/save-points/17790
- The official Foundry VTT CLI can unpack a compendium database to serialized
  document files and pack serialized documents back into a database:
  http://github.com:443/foundryvtt/foundryvtt-cli

None of that proves a delete-and-reinstall will display at the local unpacked
size, preserve every live reference, or reclaim a particular number of MB.

## Options

### 1. Recommended first: offline pack-rebuild trial, no Forge change

On a copy only, never the canonical test50 tree:

1. Pick one large pack first (for example `units-cl-10`, 12,463,583 bytes).
2. Extract it with the official Foundry CLI, rebuild a fresh LevelDB pack from
   those documents, then extract the rebuild again.
3. Prove content identity before looking at size: same document keys/IDs,
   counts, folders, and a canonical hash per document. Do not use a
   volatile-field omission option if it would hide a real difference; if the
   tool necessarily changes volatile metadata, list every changed field.
4. Only if the one-pack trial is content-identical and materially smaller,
   repeat pack by pack for all 47 declared packs, keep a per-pack report, run
   the full SWSE offline suite, and package a clearly versioned slim candidate.
5. If it is not smaller, or identity cannot be proved, stop. No slim package,
   no content trimming disguised as compaction.

This answers question 2 with zero risk to Forge. It does not by itself reclaim
Forge space, and the official CLI is not currently installed locally, so
downloading/running that tool is part of the decision below.

### 2. In parallel or first: ask Forge support the accounting question

Ask, with the exact figures, why a 116.7 MB ZIP / roughly 205 MB unpacked custom
system displays 808.58 MB after repeated Import Wizard updates; whether old
compendium files, temporary extraction, backups, or Save Points are included;
and what their supported way is to replace a custom system in place without
losing worlds that use it. This is the only route that can turn the accumulation
hypothesis into a fact without experimenting on Matt's account. No message has
been sent.

### 3. Only after 1 and preferably 2: controlled delete-and-reinstall

This is the plausible live reclaim, but it is a separate, explicit decision:

- Record every world on Matt's account using `swse`, current quotas, and the
  installed version. Stop the server; nobody online.
- Fresh Save Points **and exported ZIP backups** of the existing Star Wars world
  and disposable test world (Save Points alone do not cover compendiums/assets).
  Keep local test37/test50 and any proved slim ZIP, with hashes.
- Establish whether any live in-system compendium edits exist that are not in the
  local package. If that cannot be established, do not delete.
- Delete only the `swse` system item, re-check Data Storage, then import exactly
  one proved package and re-check the displayed size before launching anything.
- Launch the disposable world only, verify version, 47 packs, and the held
  recipe; do not enter existing gameplay or Mos Eisley to “see if it worked.”
- Abort/rollback expectation: deletion itself is irreversible per Forge docs.
  Rollback means reinstalling a backed-up ZIP and, if needed, restoring exported
  worlds; it is not an undo button and the displayed size could return.

Risks: worlds using `swse` cannot be assumed launchable while the system is
absent; live-only compendium edits could be lost; asset paths, pack locks,
migrations, or Forge accounting could behave differently than expected; and if
808.58 MB includes something outside the system item, reclaim could be smaller
than hoped. Best case is not promised here.

### Not recommended

- **Importing a slim or newer ZIP over the top as a reclaim:** replacement versus
  accumulation is exactly what is unknown; it could grow storage again.
- **Code-only / packs-omitted update ZIP:** merge behaviour is undocumented in
  the sources found; it could leave a broken or mixed system.
- **Removing the 21 units packs:** that is content loss (about 184 MB locally),
  breaks the 47-pack expectation and any references, and is not compaction.
- **A second system ID for testing:** duplicates the packs on the same quota and
  does not help the existing world.
- **Buying quota:** avoids the question; not a reclaim.

## Exact decision Matt needs to make now

> Approve an offline-only pack-rebuild trial on a copy, including downloading and
> running the official Foundry VTT CLI, starting with one large units pack and
> stopping unless every document proves identical — yes or no?

That decision does **not** authorize a Forge import, deletion, support message,
or content removal. A later decision, with the measured slim size (or proof
there is no headroom) and ideally Forge support's answer, is whether to do the
controlled delete-and-reinstall in option 3.

## Timing, honestly

The offline trial is the next SWSE slice if Matt approves it; no completion time
is promised. Live reclaim cannot be scheduled until the trial result and the
separate delete-and-reinstall decision exist. Until then the storage hold stays:
SWSE keeps building offline, Fallout/League use the tab, and no SWSE test is
live-imported.
