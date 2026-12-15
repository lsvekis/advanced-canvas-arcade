"""Rebuild individual downloads and the website's repository snapshot."""
from pathlib import Path
import json,zipfile
root=Path(__file__).resolve().parents[1]
for entry in json.loads((root/'assets/projects.json').read_text()):
    project=json.loads((root/'assets/content'/(entry['id']+'.json')).read_text())
    folder=root/project['folder']
    with zipfile.ZipFile(root/'downloads'/(project['id']+'-'+project['slug']+'.zip'),'w',zipfile.ZIP_DEFLATED) as archive:
        for file in folder.iterdir():
            if file.is_file():archive.write(file,str(file.relative_to(folder.parent)))
output=root/'downloads/advanced-canvas-arcade-repository.zip'
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as archive:
    for file in root.rglob('*'):
        if file.is_file() and file!=output and file.name!='full-authoring-reference.json' and '.git' not in file.parts:
            archive.write(file,str(Path(root.name)/file.relative_to(root)))
print('Refreshed 50 finished-game downloads and repository snapshot.')
