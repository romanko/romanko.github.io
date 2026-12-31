"""Build the portal's responsive backdrops with the original CSS layer order."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import subprocess
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w, TemporaryDirectory() as tmp:
 b=w.chromium.launch(channel='chrome')
 for name,width,height in [('wide',1640,1060),('medium',1100,1200),('narrow',670,1876)]:
  p=b.new_page(viewport=dict(width=width,height=height))
  p.goto((root/'uk/index.html').as_uri())
  p.evaluate("document.querySelector('.sky').classList.add('render-layers')")
  p.add_style_tag(content="""body{margin:0;padding:0;max-width:none}.history{height:100vh}.history>:not(.sky),footer{display:none!important}
  .portal .sky{inset:0;transform:none;mask-image:none;width:100%}
  .portal .sky .epoch,.portal .sky .lights{display:block}
  .portal .sky{background:linear-gradient(#122239,#112742 62%,#2c2131 90%,#ffb052)}
  """)
  p.evaluate("""Promise.all([...document.querySelectorAll('.sky>div')].map(el=>{
   let im=new Image(); im.src=getComputedStyle(el).backgroundImage.slice(5,-2);return im.decode()
  }))""")
  fn=Path(tmp)/(name+'.png')
  p.screenshot(path=str(fn))
  subprocess.run(['cwebp','-quiet','-q','91','-m','6',str(fn),'-o',str(root/'images/millennium'/('sky-'+name+'.webp'))],check=True)
  p.close()
