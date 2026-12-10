from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from math import sin,cos,pi
from pypdf import PdfReader
for n,f in [('Sans','Trebuchet MS'),('Strong','Trebuchet MS Bold'),('Display','Georgia'),('Italic','Georgia Italic'),('Num','DIN Alternate Bold')]:
 pdfmetrics.registerFont(TTFont(n,'/System/Library/Fonts/Supplemental/'+f+'.ttf'))
out='output/pdf/El-Bocha-Presupuesto-Perla-Negra.pdf'
c=Canvas(out,pagesize=A4); W,H=A4
c.setTitle('Perla Negra · Presupuesto para El Bocha'); c.setAuthor('Ing. Luis Agustín Arispe')
night='#102F36';sea='#116567';mint='#C5E5D8';cream='#FBF7EF';sand='#E5BD87';ink='#19393B';body='#395353';rule='#BACDC3';pink='#F4D2BB'
def fill(v):c.setFillColor(HexColor(v))
def bx(x,y,w,h,v):fill(v);c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def tx(x,y,s,z=12,f='Sans',v=ink,right=False):
 fill(v);c.setFont(f,z);(c.drawRightString if right else c.drawString)(x,H-y,s)
def ln(x,y,X,Y,v=rule,width=.8):
 c.setStrokeColor(HexColor(v));c.setLineWidth(width);c.line(x,H-y,X,H-Y)
def para(x,y,w,s,z=12,l=17,v=body):
 p=Paragraph(s,ParagraphStyle('s',fontName='Sans',fontSize=z,leading=l,textColor=HexColor(v)));_,h=p.wrap(w,900);p.drawOn(c,x,H-y-h);return y+h
def header(s,dark=False):
 v=mint if dark else sea
 tx(37,35,'PERLA  /  SOFTWARE DE GESTIÓN',10,'Strong',v);tx(W-37,35,s,10,'Sans',v,True);ln(37,49,W-37,49,v,.5)
def foot(i):
 ln(37,794,W-37,794);tx(37,814,'El Bocha    /    Plan Perla Negra',9,'Sans',body);tx(W-37,814,f'0{i} / 02',9,'Num',body,True)
def compass(x,y,r):
 c.saveState();c.translate(x,H-y)
 c.setStrokeColor(HexColor('#608681'));c.setLineWidth(.65)
 c.circle(0,0,r,fill=0);c.circle(0,0,r-4,fill=0)
 for i in range(32):
  t=i*pi/16
  c.line((r-4)*cos(t),(r-4)*sin(t),(r-(12 if i%4==0 else 7))*cos(t),(r-(12 if i%4==0 else 7))*sin(t))
 c.rotate(-24)
 for scale in (1,-1):
  for side,col in ((1,sand if scale==1 else '#729F97'),(-1,'#AC834E' if scale==1 else '#375C5B')):
   fill(col);path=c.beginPath();path.moveTo(0,scale*(r-14));path.lineTo(side*11,0);path.lineTo(0,0);path.close();c.drawPath(path,fill=1,stroke=0)
 fill(night);c.circle(0,0,5,fill=1,stroke=0);c.restoreState()
def icon(x,y,k,v=sea):
 c.saveState();c.translate(x,H-y);c.scale(1,-1);c.setStrokeColor(HexColor(v));c.setLineWidth(1.6);c.setLineCap(1);c.setLineJoin(1)
 def path(*pts):
  p=c.beginPath();p.moveTo(*pts[0])
  for pt in pts[1:]:p.lineTo(*pt)
  c.drawPath(p)
 def rect(a,b,w,h):c.roundRect(a,b,w,h,1.5,fill=0)
 if k=='scale':path((2,5),(20,5),(17,10),(5,10),(2,5));rect(3,13,16,8);c.circle(11,17,2,fill=0)
 if k=='cash':rect(1,5,20,14);path((2,10),(20,10));path((5,15),(10,15))
 if k=='box':path((2,7),(11,2),(21,7),(21,17),(11,22),(2,17),(2,7),(11,12),(21,7));path((11,12),(11,21))
 if k=='tag':path((2,3),(12,3),(22,13),(13,22),(2,11),(2,3));c.circle(7,7,1.1,fill=0)
 if k=='truck':rect(1,5,13,11);path((14,9),(18,9),(22,14),(22,17),(14,17));c.circle(5,18,2,fill=0);c.circle(18,18,2,fill=0)
 if k=='back':path((9,4),(3,10),(9,16));path((4,10),(14,10),(20,12),(20,20))
 if k=='chart':path((2,2),(2,21),(22,21));path((6,16),(6,12));path((12,16),(12,8));path((18,16),(18,4))
 if k=='lock':rect(3,10,16,11);c.arc(6,0,16,16,0,180);path((11,14),(11,17))
 c.restoreState()
def item(y,k,t,s):
 icon(40,y+3,k);tx(80,y+17,t,16,'Display');para(80,y+24,465,s,12,16);ln(38,y+70,W-38,y+70)

def pearl(x,y):
 compass(x,y,75)
 for j in range(3):
  c.setStrokeColor(HexColor(sand))
  c.setLineWidth(.7)
  c.bezier(x-53,H-y-86-j*5,x-18,H-y-73-j*5,x+14,H-y-99-j*5,x+53,H-y-86-j*5)
 c.saveState()
 p=c.beginPath();p.circle(x,H-y,31);c.clipPath(p,stroke=0)
 c.radialGradient(x-11,H-y+13,48,[HexColor(v) for v in ['#E9FAEF','#728A96','#233544','#070F19','#4A5958','#E0BD83']],[0,.14,.34,.68,.86,1])
 c.restoreState()
 c.setStrokeColor(HexColor(sand));c.circle(x,H-y,31,stroke=1)
bx(0,0,W,H,cream);bx(0,0,W,300,night);header('PRESUPUESTO  /  EL BOCHA',True)
tx(38,92,'LICENCIA DE USO',11,'Strong',sand)
tx(34,157,'Perla Negra',54,'Display',cream)
tx(37,201,'para El Bocha',30,'Italic',sand)
tx(38,264,'1 local     /     Hasta 3 usuarios     /     Caja sin conexión a internet',12,'Sans',mint)
pearl(462,157)
tx(37,350,'Una venta en el almacén',27,'Display')
item(375,'scale','En el mostrador','Un cliente lleva un paquete de yerba y 350 gramos de queso. Escaneás la yerba, ingresás el peso del queso y Perla calcula cuánto cobrar.')
item(458,'cash','Al cobrar','Elegís cómo te paga, aplicás el descuento si corresponde y registrás la venta. Si después cambia el precio de la yerba, el comprobante conserva el que cobraste.')
item(541,'box','Al reponer','La venta descuenta un paquete de yerba y 350 gramos de queso. Si la yerba llega al mínimo que fijaste, aparece entre los productos para reponer.')
item(624,'chart','Al cerrar el turno','Comparás el efectivo de la caja con las ventas del turno. Podés revisar por separado lo que cobraste con tarjeta y por transferencia.')
bx(37,715,521,60,mint);tx(51,738,'La instalación en El Bocha',16,'Display')
para(51,745,490,'Cargamos unos 2.000 artículos, configuramos la PC y probamos el lector. Practicamos una venta y un cierre con tu equipo. Dejamos una guía de uso y verificamos la recuperación de un respaldo.',10,12)
foot(1);c.showPage()
bx(0,0,W,H,cream);bx(0,0,W,212,night);header('EL BOCHA  /  PLAN PERLA NEGRA',True)
tx(38,88,'20 CUOTAS MENSUALES SIN RECARGO',11,'Strong',sand)
tx(35,149,'USD 120',49,'Display',cream)
tx(38,182,'USD 40 de licencia  +  USD 80 de mantenimiento',15,'Strong',mint)
compass(501,128,47)
tx(37,255,'Forma de pago',25,'Display')
for y,when,detail,price in [(300,'Al comenzar','Anticipo por la carga de productos.','USD 125'),(353,'Al instalar la caja','USD 125 por el saldo de la carga y USD 50 a cuenta de la licencia.','USD 175'),(406,'Del mes 1 al 20','La primera cuota vence 30 días después de la instalación.','USD 120 / mes'),(459,'Desde el mes 21','La licencia queda paga. Solo continúa el mantenimiento.','USD 80 / mes')]:
 ln(38,y-23,558,y-23);tx(38,y,when,15,'Strong');tx(38,y+17,detail,11);tx(557,y,price,18,'Num',sea,True)
bx(37,501,521,54,mint);tx(52,522,'Pago en pesos',14,'Strong',sea)
tx(52,541,'Cada cuota se paga en pesos argentinos al tipo de cambio del dólar del día del pago.',12)
tx(38,590,'Mantenimiento y alcance',20,'Display')
para(38,601,514,'Incluye asistencia de uso, revisión periódica y corrección de fallas. Los datos y las copias de seguridad quedan en el local. Las funciones adicionales se presupuestan por separado.',12,16)
para(38,642,514,'Los comprobantes son de uso interno. Esta propuesta no incluye equipamiento, facturación fiscal ni integración con ARCA.',11,14)
from PIL import Image, ImageChops
from reportlab.lib.utils import ImageReader
tx(38,702,'Empresas que confiaron en mí',18,'Display')
bx(37,713,521,49,'#FFFFFF')
for i,name in enumerate(['materiales-tandil','aqua-sanitarios','fabrica-argentina-de-asfaltos','ortopedia-tandil','gamma-distribuidora']):
 im=Image.open('assets/referencias/'+name+'.png').convert('RGBA')
 layer=Image.new('RGB',im.size,'white');layer.paste(im,mask=im.getchannel('A'))
 bbox=ImageChops.difference(layer,Image.new('RGB',im.size,'white')).convert('L').point(lambda p:255 if p>42 else 0).getbbox()
 logo=layer.crop(bbox); scale=min(89/logo.width,39/logo.height); w,h=logo.width*scale,logo.height*scale
 c.drawImage(ImageReader(logo),37+(i+.5)*521/5-w/2,H-737.5-h/2,w,h)
tx(38,780,'Ing. Luis Agustín Arispe   ·   WhatsApp 249 456 7818',11,'Strong',sea);c.linkURL('https://wa.me/5492494567818',(38,H-787,340,H-765));foot(2);c.save()
