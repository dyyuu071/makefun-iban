# makefun-iban

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) [![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/dyyuu071/makefun-iban/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) [![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/dyyuu071/makefun-iban/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fast bulk IBAN checksum validator in Node: one pass over the input
bytes, spaces skipped and case folded as they come, the rearranged
number accumulated mod 97, and settled-invalid lines skipped with a
native LF search. Reads the only file in `/input`, writes one
`CC VALID` / `CC INVALID` line per input line to `/output`.

Run as the grader does: `node main.ts`.
