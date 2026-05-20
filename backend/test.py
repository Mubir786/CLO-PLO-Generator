import urllib.request
import json
import urllib.error

data = json.dumps([{"id": "CLO1", "description": "Test", "bloomLevel": "Apply", "mappedPLOs": []}]).encode('utf-8')
req = urllib.request.Request('http://localhost:8000/api/map_plos', data=data, headers={'Content-Type': 'application/json'})

try:
    res = urllib.request.urlopen(req)
    print(res.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print(e.read().decode('utf-8'))
