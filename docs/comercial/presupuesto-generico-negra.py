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
out='output/pdf/Perla-Negra-Licencia-y-Mantenimiento.pdf'
c=Canvas(out,pagesize=A4); W,H=A4
c.setTitle('Perla Negra · Plan de gestión para comercios'); c.setAuthor('Ing. Luis Agustín Arispe')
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
 ln(37,794,W-37,794);tx(37,814,'Perla Negra   /   Propuesta comercial',9,'Sans',body);tx(W-37,814,f'0{i} / 03',9,'Num',body,True)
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
bx(0,0,W,H,cream);bx(0,0,W,338,night);header('Licencia de uso',True)
tx(37,100,'PLAN DE GESTIÓN PARA UN LOCAL',10,'Strong',sand);tx(35,162,'Perla Negra',49,'Display',cream)
tx(38,211,'Ventas, caja y stock',23,'Display',mint)
para(38,228,310,'Para quien atiende el mostrador y para quien revisa los números al final del día.',13,18,cream)
compass(456,179,70)
tx(38,305,'1 local    /    Hasta 3 usuarios    /    Acceso desde PC o celular',11,'Sans',cream)
tx(37,388,'Cómo registrás una venta',27,'Display')
item(419,'tag','En el mostrador','Un cliente lleva dos pilas y una linterna. Escaneás los códigos o buscás los artículos por nombre. Si vendés por peso, cargás el peso y Perla calcula el precio.')
item(508,'cash','El cliente paga por transferencia','Elegís el medio de pago y confirmás la venta. Podés aplicar un descuento e imprimir el comprobante interno. Quedan guardados los artículos y el precio que cobraste.')
item(597,'box','Queda una sola linterna','Cuando confirmás la venta, Perla descuenta la linterna del stock. Si marcaste un mínimo de dos y queda una, te avisa que hay que reponer.')
bx(37,701,521,66,mint);tx(51,726,'Cuando cerrás la caja',15,'Display')
para(51,735,490,'Contás el efectivo y comparás lo que hay en la caja con lo que figura en Perla. Las transferencias y los pagos con tarjeta aparecen por separado.',11,15)
foot(1);c.showPage()
bx(0,0,W,H,cream);header('Qué incluye el plan')
tx(37,110,'Al día siguiente, ¿qué reponés?',28,'Display')
para(38,127,512,'Queda una linterna. Antes de hacer el pedido, podés revisar a quién le compraste la última vez y cuántas vendiste en el mes.',13,17)
for y,k,t,s in [
 (185,'truck','¿A quién se la compraste?','Consultá las compras y los datos del proveedor. Cuando llega la mercadería, cargá la compra y la cantidad que recibiste.'),
 (268,'tag','¿Cambió el precio?','Actualizá el precio en el catálogo e imprimí una etiqueta. Podés ordenar los artículos por rubro, marca y código. Las ventas anteriores conservan su precio.'),
 (351,'box','¿Te coincide el stock?','Contá las unidades que tenés y comparalas con el stock que figura en Perla. Si una linterna se rompió, podés darla de baja y anotar el motivo.'),
 (434,'back','¿Te devolvieron un producto?','Buscá la venta original, verificá qué llevó y cuánto pagó. Registrá la devolución para que quede en el historial.'),
 (517,'chart','¿Conviene pedir más la próxima vez?','En Resultados podés ver qué productos tuvieron más salida, comparar días o meses y consultar los cobros por medio de pago. Podés imprimir o descargar el informe.'),
 (600,'lock','¿Quién puede ver o cambiar los datos?','Asigná a cada persona los permisos que necesita para su tarea. El plan incluye tres usuarios para el local.')]: item(y,k,t,s)
bx(37,702,521,67,pink);tx(51,726,'Antes de la primera venta',15,'Display')
para(51,736,489,'Configuramos la caja y cargamos un catálogo de hasta 2.000 artículos con los datos que nos pases. Después practicamos una venta y un cierre con tu equipo.',11,14)
foot(2);c.showPage()
bx(0,0,W,H,cream);header('Condiciones comerciales');tx(37,112,'Licencia y mantenimiento',34,'Display')
bx(37,134,521,124,sea);tx(55,161,'20 CUOTAS MENSUALES',11,'Strong',mint);tx(53,210,'USD 120',49,'Display',cream);tx(56,238,'USD 40 de licencia  +  USD 80 de mantenimiento',15,'Strong',cream)
tx(37,295,'Calendario de pagos',24,'Display')
for y,when,detail,price in [(334,'Al comenzar','Primera mitad de la carga del catálogo.','USD 125'),(385,'Al instalar','USD 125 de catálogo y USD 50 de licencia.','USD 175'),(436,'Meses 1 a 20','La primera cuota vence 30 días después de la instalación.','USD 120 / mes'),(487,'Desde el mes 21','La licencia queda saldada. Continúa el mantenimiento.','USD 80 / mes')]:
 ln(38,y-23,558,y-23);tx(38,y,when,15,'Strong');tx(38,y+18,detail,11);tx(557,y,price,18,'Num',sea,True)
bx(37,525,521,78,mint);tx(52,551,'Qué cubre el mantenimiento',17,'Display');para(52,561,488,'Alojamiento en la nube, soporte técnico y consultas de uso, revisión mensual, corrección de fallas, actualizaciones de seguridad y control de las copias de seguridad.',11,15)
tx(38,627,'Alcance de esta propuesta',11,'Strong');para(38,635,519,'Versión web con conexión a internet y comprobantes de uso interno. Equipamiento, facturación fiscal y ampliaciones se presupuestan por separado.',10,13)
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
tx(38,780,'Ing. Luis Agustín Arispe   ·   WhatsApp 249 456 7818',11,'Strong',sea);foot(3);c.save()
pages=PdfReader(out).pages
assert len(pages)==3 and 'USD 2.700' not in ''.join(p.extract_text() for p in pages)
