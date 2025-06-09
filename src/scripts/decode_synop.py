# decode_synop.py
import sys
import json
from pymetdecoder import synop as s

synop_input = sys.argv[1]
output = s.SYNOP().decode(synop_input)
print(json.dumps(output))
