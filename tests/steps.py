"""Print the step anchors of a lesson source file, numbered the way the lesson engine numbers them."""
import re, sys
def steps(src, uid):
    seen, out = {}, []
    for t in re.findall(r'<section data-step="([a-z]+)"', open(src, encoding='utf8').read()):
        seen[t] = seen.get(t, 0) + 1
        out.append(f'{uid}-{t}' + (f'-{seen[t]}' if seen[t] > 1 else ''))
    return out
if __name__ == '__main__':
    print(' '.join(steps(sys.argv[1], sys.argv[2])))
