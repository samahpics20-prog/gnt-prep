"""rec_json.py: the lecture-recording tiles file for the site's "Upload recordings (.json)" input (Notes uploads page).

  python3 tools/rec_json.py <out.json> <slug>=<Drive file ID>[,<ID of part 2>,...] [<slug>=...]

Give each lecture's video file IDs in part order (one ID for a lecture recorded in one file). The tile on the lecture
page opens the video on Google Drive, so Drive's own sharing decides who can watch. Uploading merges these lectures
into the tiles already on the site; other lectures are left as they are.
Prints "OK <n> lectures" or "ERROR ..." (exit code 1, nothing written)."""
import sys, re, json


def main():
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    out, rec = a[0], {}
    for arg in a[1:]:
        m = re.match(r'^([a-z0-9-]+)=([\w,-]+)$', arg)
        if not m: print('ERROR bad argument: ' + arg); sys.exit(1)
        ids = [x for x in m.group(2).split(',') if x]
        if not ids or any(not re.match(r'^[\w-]{20,}$', x) for x in ids): print('ERROR bad Drive file ID for ' + m.group(1)); sys.exit(1)
        rec[m.group(1)] = [{'id': x} if len(ids) == 1 else {'id': x, 't': 'Part %d' % (k + 1)} for k, x in enumerate(ids)]
    json.dump(rec, open(out, 'w', encoding='utf-8'), indent=1)
    print('OK %d lectures' % len(rec))


if __name__ == '__main__':
    main()
