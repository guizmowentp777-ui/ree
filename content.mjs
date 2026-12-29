// Valeurs de départ. Après le premier enregistrement, la version de l’atelier vit dans Netlify Blobs.
const pic = name => '/assets/photos/'+name+'.webp'
const piece = (id,title,category,description,technique,photos,featured=false) =>
  ({id,title,category,description,technique,photos:photos.map(pic),featured})
export const initial = {
  site:{
    name:"Ô Fil d’Art Mony", artisan:"Nathalie", location:"Luc-sur-Aude", area:"près de Limoux",
    address:"9 rue du Colonel Beltrame", zip:"11190", phone:"06 10 32 01 61",
    email:"contact@ofildartmony.fr", hours:"",
    facebook:"https://www.facebook.com/ofildartmony/", instagram:"https://www.instagram.com/ofildartmony/",
    shop:"https://ofildartmony.fr/boutique/",
    logo:"/assets/logo.png", hero:pic('couture'), portrait:pic('nathalie'), studio:pic('atelier'),
    heroAlt:"Une étoffe fleurie sous le pied d’une machine à coudre, illustration de l’art de la couture",
    title:"La couture", accent:"à votre mesure", intro:"Housses pour vans aménagés, créations textiles et retouches, cousues dans mon atelier près de Limoux.",
    short:"Je m’appelle Nathalie. Petite, j’ai appris à coudre auprès de ma grand-mère en Haute-Saône. À deux, sur sa Singer à pédale, nous habillions d’abord mes poupées, puis nous cousions mes vêtements.",
    story:"Plus tard, j’ai confectionné les habits de mes trois enfants. Après avoir travaillé dans la vente en Côte-d’Or, je me suis installée dans le Sud. C’est à Luc-sur-Aude que la couture est devenue mon métier.",
    approach:"Pour habiller un matelas de van, j’observe la découpe des angles et la façon dont la banquette se déplie. Pour reprendre un manteau, je regarde son tombé et ses finitions. Ce sont ces détails qui guident mon travail, à la machine comme à la main. Je choisis mes tissus en privilégiant les fournisseurs locaux.",
    galleryIntro:"Du premier trousseau aux banquettes d’un van, voici quelques pièces passées entre mes mains.",
    servicesIntro:"Un matelas aux angles découpés, un cadeau de naissance ou un vêtement à reprendre ? Découvrez comment préparer votre demande.",
    quoteIntro:"Décrivez votre idée, même si les détails restent à choisir. Je vous recontacterai pour en discuter.",
    contactIntro:"Une question sur un tissu ou une retouche ? Vous pouvez m’écrire ou m’appeler avant de passer à l’atelier.",
    fee:"Pour les housses sur mesure, l’étude du devis coûte 25 €. Ce montant est déduit de la facture si vous confirmez la commande.",
    legal:"Nathalie Aguilar, entrepreneuse individuelle (EI)\nSIREN 883 038 945\nDirectrice de la publication, Nathalie Aguilar",
    host:"Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis. Tél. +1 415 323 3482. E-mail support@netlify.com.",
    rights:"Les visuels des réalisations, le logo et les photographies de l’atelier proviennent d’Ô Fil d’Art Mony. Le visuel de couture en ouverture est une illustration créée par IA.",
    privacyExtra:""
  },
  categories:["Vans aménagés","Naissance","Sacs","Maison","Jeux","Retouches"],
  pieces:[
    piece("banquette","Banquette bleu lagon","Vans aménagés","Un dossier et une assise coordonnés au fond du van. Le bleu du tissu contraste avec le bois clair des coffres.","Housses sur mesure",["van"],true),
    piece("renard","Trousseau renard","Naissance","Un même petit renard décliné sur un ensemble de pièces pour le change et les sorties. Le motif se retrouve jusque sur les accessoires.","",["trousseau","linge","bavoirs","nomade"],true),
    piece("breton","Sac au cœur breton","Sacs","Une grande courbe claire traverse le panneau orange et met en valeur un empiècement imprimé. Les anses sombres reprennent la couleur du fond.","Assemblage de simili",["sac"],true),
    piece("souris","La souris cale-porte","Maison","De grandes oreilles en tissu fleuri pour une petite souris qui garde la porte ouverte. Voici les versions en lin et en jean.","",["souris","denim"]),
    piece("soleil","Banquette mandarine","Vans aménagés","Plusieurs mousses habillées dans un même orange vif épousent l’angle de la banquette et le contour du mobilier.","Confection sur mesure",["orange"]),
    piece("dominos","Dominos en tissu","Jeux","Des rectangles de tissu à associer par motif ou par couleur, avec un pochon pour les ranger après la partie.","",["dominos","jeu"]),
    piece("manteau","Les bords du manteau","Retouches","Sur ce manteau clair, un biais ton sur ton souligne la courbe du bord et protège la finition.","Pose d’un biais en simili",["manteau"]),
    piece("gouttes","Lingettes en goutte","Maison","Le côté imprimé mêle fleurs et feuillage. Le revers en éponge velours de bambou et la pointe fine permettent de passer autour des yeux.","",["lingettes"]),
    piece("change","Matelas à langer nomade","Naissance","Une face toute douce, une autre à motifs. Une fois replié, le matelas se glisse dans un sac à langer.","",["nomade","trousseau"])
  ],
  services:[
    {id:"vans",title:"Housses pour vans",photo:pic("van"),description:"Je confectionne des housses amovibles et lavables pour les mousses et matelas de votre van, même lorsque les angles sont irréguliers. Je réalise aussi des rideaux et des rangements en tissu.",options:"Choisissons la couleur et la résistance du tissu selon vos voyages. Pour les rideaux, précisez le mode de fixation.",info:"Joignez si possible une photo d’ensemble et les mesures de chaque mousse, épaisseur comprise.",price:"Sur devis",active:true},
    {id:"creation",title:"Créations sur mesure",photo:pic("linge"),description:"Un sac pour le quotidien, un trousseau de naissance, un vêtement d’enfant ou un accessoire pour la maison. Je construis chaque pièce à partir de votre idée et de l’usage que vous en ferez.",options:"On peut associer un imprimé à un uni, modifier le format d’un sac ou coordonner plusieurs éléments d’un trousseau.",info:"Un dessin ou une photo aide à préciser les formes et les couleurs que vous aimez.",price:"Sur devis",active:true},
    {id:"retouches",title:"Retouches",photo:pic("manteau"),description:"Je reprends la taille ou la longueur de vos vêtements, remplace les fermetures et répare les détails usés. Je réalise aussi les ourlets de rideaux.",options:"Selon le tissu et le rendu souhaité, la finition se fait à la machine ou à la main, avec un point invisible.",info:"Merci d’apporter des vêtements lavés. Les fournitures s’ajoutent au prix de la retouche.",price:"Ourlet simple de pantalon à partir de 15 € (tarif 2026)",active:true}
  ]
}
export const statuses=['Nouvelle','En cours','Acceptée','Terminée']
export const routes=['/','/creations','/prestations','/sur-mesure','/atelier','/contact','/mentions-legales','/confidentialite']
export const photoFields=['logo','hero','portrait','studio']
export const allPhotos=c=>[...photoFields.map(k=>c.site[k]),...c.pieces.flatMap(p=>p.photos),...c.services.map(s=>s.photo)]
export const includesPhoto=(c,url)=>allPhotos(c).includes(url)

