(function(root){
  'use strict';
  function route(question){
    var q=String(question).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    var rules=[
      [/allerg|intoxic|moisi|pourri|malade|حساسية/, 'qualite', 'Pour votre sécurité, ne consommez pas un produit suspect. Conservez la référence de commande et une photo du produit, puis contactez notre équipe. Une photo seule ne permet pas de certifier la qualité sanitaire.'],
      [/reclam|abim|rembours|manquant|retour|qualite/, 'reclamation', 'Un produit abîmé ou manquant ? Préparez la référence de commande, le produit concerné et une photo si utile. Transmettez-les directement à notre équipe pour examen. Aucun remboursement n’est confirmé automatiquement.'],
      [/suivi|suivre|tracking|where.*order|فين.*طلب|commande.*(arriv|retard|statut)|annul|modifier.*commande/, 'suivi', 'Pour suivre, modifier ou annuler une commande, contactez notre équipe avec sa référence. Cet assistant public ne consulte pas vos commandes privées et ne confirme pas leur statut.'],
      [/livrai|livre|delai|delivery|توصيل|frais.*transport/, 'livraison', 'La zone, le créneau et les frais doivent être confirmés pour votre commande. Consultez les conditions affichées au panier, puis faites confirmer votre quartier et votre créneau par notre équipe avant de commander.'],
      [/profession|\bchr\b|restaurant|hotel|grossiste|tarif.*pro|devis|factur/, 'professionnel', 'Pour un approvisionnement professionnel, préparez les produits, volumes, fréquence et quartier de livraison. Notre équipe peut établir un devis adapté. Les tarifs négociés et modalités de facturation nécessitent sa confirmation.'],
      [/paiement|payer|carte bancaire|cash|payment|خلص/, 'paiement', 'Consultez les moyens de paiement proposés à la validation du panier. Ne communiquez jamais votre numéro de carte, code bancaire ou mot de passe dans ce chat. Notre équipe peut préciser les modalités applicables.'],
      [/compte|connexion|connecter|password|mot de passe/, 'compte', 'Utilisez « Mon espace » pour vous connecter ou créer votre compte. En cas de mot de passe oublié, utilisez la récupération proposée dans le formulaire. Ne partagez aucun identifiant secret dans le chat.'],
      [/conserv|stocker|frigo|fraicheur/, 'conservation', 'Conservez les produits selon leurs indications et leur état à réception. Séparez les produits abîmés et surveillez température et humidité. Indiquez le produit à notre équipe pour un conseil adapté ; une durée de conservation ne peut pas être garantie ici.'],
      [/budget|econom|moins cher|pas cher/, 'budget', 'Pour maîtriser votre budget, comparez les prix du catalogue à unité identique (kg, pièce ou caisse), puis vérifiez le total du panier. Le conditionnement et les frais peuvent changer le montant final. Aucun panier automatique n’est ajouté.'],
      [/rupture|remplac|alternative|indisponible/, 'alternative', 'Si un article est indisponible, cherchez une variété similaire dans le catalogue. Notre équipe doit confirmer toute substitution, son prix et son conditionnement avant validation. Aucun remplacement n’est effectué automatiquement.']
    ];
    for(var r of rules)if(r[0].test(q))return {intent:r[1],message:r[2]};
    return null;
  }
  root.ShopScenarios={route:route, suggestions:[
    ['Produits disponibles','Quels produits sont disponibles ?'],
    ['Idée de repas','Quels légumes choisir pour une salade ?'],
    ['Petit budget','Comment choisir avec un petit budget ?'],
    ['Livraison','Quelles sont les conditions de livraison ?'],
    ['Suivre une commande','Comment suivre ma commande ?'],
    ['Achats professionnels','Je souhaite un devis professionnel'],
    ['Produit abîmé','Signaler un produit abîmé'],
    ['Paiement','Quels moyens de paiement ?'],
    ['Conservation','Comment conserver mes produits ?'],
    ['Remplacement','Que faire en cas de rupture ?']
  ]};
})(typeof window==='undefined'?globalThis:window);
// Local service requests are handled before any catalogue or AI call.
(function (scenarios) {
  const legacy = scenarios.route;
  const norm = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/[إآأ]/g,'ا').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function language(q) {
    if (/[\u0600-\u06ff]|\b(salam|slm|bghit|chhal|bchhal|wach|kayn|fin|kidayr|chokran)\b/.test(q)) return 'ar';
    if (/\b(hi|hello|hey|please|thanks|help|how|what|where|my|order|orders|delivery|price|prices|cost|products|stocked|available|tomatoes|shipping|hours|buy|payment|fruit basket)\b/.test(q)) return 'en';
    return 'fr';
  }
  function say(q,fr,en,ar){return ({fr,en,ar})[language(norm(q))]}
  function route(input){
    const q=norm(input),answer=(intent,...texts)=>({intent,message:say(input,...texts)});
    const prior=legacy(input);
    if(prior&&['qualite','reclamation'].includes(prior.intent))return prior;
    if(/^(bonjour|salut|bonsoir|coucou|bjr|hello|hi|hey|salam|slm|مرحبا|السلام عليكم|سلام)( nour| ca va| عليكم)?$/.test(q))
      return answer('hello','Bonjour ! Je suis Nour. Quel produit cherchez-vous ? Vous pouvez aussi me demander comment commander ou obtenir un devis professionnel.','Hello! I’m Nour. What produce are you looking for? I can also help you place an order or request a quote.','مرحبا، أنا نور. شنو كتقلب عليه اليوم؟ نقدر نعاونك فالثمن ولا كيفاش تدير طلبية.');
    if(/^(merci|merci beaucoup|ok|super|thanks|thank you|شكرا|chokran)$/.test(q))
      return answer('thanks','Avec plaisir ! Quel autre produit souhaitez-vous comparer ?','You’re welcome! Anything else to compare?','مرحبا بيك! واش بغيتي شي حاجة أخرى؟');
    if(/(?:^|\s)(?:payment|pay|cash on delivery|card|الاداء|الدفع|نخلص|خلص)(?:$|\s)/.test(q)&&!prior?.intent?.includes('qualite'))
      return answer('paiement','Consultez les moyens de paiement à la validation du panier. Ne partagez pas de données bancaires ici.','Check payment options at checkout. Never share card details or passwords in chat.','شوف طرق الأداء فالسلة. ما تعطيش معلومات البطاقة ولا كلمة السر هنا.');
    if(/forgot.*password|sign up|sign in|my account|حسابي|كلمة السر/.test(q))
      return answer('compte','Utilisez Mon espace pour vous connecter ou récupérer votre accès.','Open your account area to sign in or use password recovery.','دخل للفضاء ديالك باش تسجل الدخول ولا تسترجع كلمة السر.');
    if(/(?:^|\s)(?:frais|le prix|combien|les tarifs|الاثمنة|الاسعار|شحال|الاثمان)$/.test(q)&&!/(livrai|produit|fruit|legume)/.test(q))
      return answer('price','Quel produit vous intéresse ? Exemple : « prix des oranges ».','Which product should I check?','شنو هو المنتوج اللي بغيتي تعرف الثمن ديالو؟');

    if(/annul|cancel|modifier.*commande|changer.*adresse|الغاء/.test(q))
      return answer('suivi','Pour modifier ou annuler une commande, envoyez sa référence et la modification souhaitée en privé à l’équipe. Attendez sa confirmation avant de repasser commande.','Send the order reference and requested change to our team privately. Wait for confirmation before placing a new order.','صيفط رقم الطلبية والتغيير اللي بغيتي للفريق فالخاص وتسنى التأكيد.');
    if(/suivi|suivre|ou en est|ou est ma commande|ma commande|tracking|track.*order|where.*order|my order|retard|فين.*طلب|fin.*(commande|talab)|طلبيتي|تتبع|commande (n |numero )?\d/.test(q))
      return answer('suivi','Pour le suivi, ouvrez WhatsApp et indiquez uniquement la référence de commande à notre équipe. Je ne consulte pas vos commandes privées.','Use the WhatsApp tracking button and share your order reference privately. I cannot access individual orders.','باش تعرف فين وصلات الطلبية، صيفط الرقم ديالها للفريق فالواتساب. ما عنديش الولوج للطلبيات الخاصة.');
    if(/profession|devis|restaurant|grossiste|tarif.*pro|\bchr\b|facture|wholesale|quote|مطعم|بالجملة/.test(q))
      return answer('professionnel','Pour un devis, précisez votre ville, les produits, les kilos ou caisses par livraison et la fréquence. Exemple : « Café à Casablanca, 15 kg d’oranges à jus chaque lundi ». Envoyez votre liste à l’équipe.','For a quote, send your city, products, quantities per delivery and delivery days to the team.','باش تاخد عرض الثمن، صيفط المدينة والمنتوجات والكمية وعدد المرات فالسيمانة.');
    if(/(?:frais|cout|tarif|prix|combien|chhal|bchhal).*(?:livrai|livre|transport|tawsil)|delivery (fee|cost)|shipping cost|ثمن التوصيل|بشحال التوصيل/.test(q))
      return answer('livraison','Les frais dépendent de la destination et du panier. Indiquez votre quartier au moment de commander et vérifiez le total avant validation. Si les frais ne sont pas affichés, demandez leur montant à l’équipe.','Enter your area at checkout and review the total. If no delivery fee is shown, ask the team before confirming.','دخل الحي ديالك وشوف المجموع قبل التأكيد. إلا ما بانش ثمن التوصيل سول الفريق.');
    if(/livrai|livre|delai|delivery|توصيل|كتوصل|tawsil|shipping/.test(q)){
      if(/zone|quartier|ville|livrez vous|casablanca|rabat|area|where/.test(q))
        return answer('livraison','Dans quelle ville et quel quartier souhaitez-vous être livré ? Envoyez ces deux informations à l’équipe pour vérifier la desserte.','Send your city and neighbourhood to the team to check delivery coverage.','صيفط المدينة والحي للفريق باش يتأكد واش كاين التوصيل عندك.');
      return answer('livraison','Pour choisir une livraison, préparez votre panier puis indiquez la destination. Consultez les créneaux proposés et attendez la confirmation de l’équipe. Vous cherchez les frais ou le suivi d’une commande ?','Enter your destination at checkout and check the proposed slots. The team confirms the delivery time. Do you need fees or order tracking?','دخل الوجهة وشوف المواعيد المقترحة. الفريق هو اللي كيأكد وقت التوصيل.');
    }
    if(/contact|telephone|whatsapp|joindre|appeler|parler.*(humain|agent)|conseiller|call you|واتساب/.test(q))
      return answer('contact','Vous pouvez appeler Vita Fresh ou ouvrir une conversation WhatsApp avec l’équipe grâce aux boutons ci-dessous.','Call Vita Fresh or open WhatsApp using the buttons below.','تقدر تعيط للفريق ولا تواصل معاه فالواتساب من هنا.');
    if(/horaire|ouvert|fermeture|opening hours|when.*open/.test(q))
      return answer('contact','Pour vérifier les horaires du jour, précisez à l’équipe si votre demande concerne la prise de commande ou le retrait.','Ask the team for today’s ordering or pickup hours.','سول الفريق على مواعيد الطلب ولا الاستلام ديال اليوم.');
    if(/comment.*command|passer.*commande|commander|panier|acheter|how.*(buy|order)|place.*order|بغيت نطلب|bghit ncommand/.test(q))
      return answer('commande','Choisissez un produit dans le catalogue, réglez la quantité avec + et −, puis ouvrez le panier. Vérifiez les unités et le montant avant de remplir vos coordonnées et de valider.','Select produce, adjust quantities with + and −, then open your basket. Review units and total before entering your details and confirming.','اختار المنتوج والكمية، حل السلة وراجع الثمن والوحدة قبل ما تعمر المعلومات وتأكد.');
    if(prior)return prior;
    if(/^(aide|help|qui es tu|qui etes vous|que fais tu|menu|comment ca marche|que proposes tu|مساعدة)$/.test(q))
      return answer('help','Je peux chercher un produit, comparer ses prix ou vous guider pour commander. Essayez « prix des tomates », « payer » ou « suivre ma commande ».','Try “tomato prices”, “payment” or “track my order”.','سولني على ثمن شي منتوج، الأداء ولا تتبع الطلبية.');
    if(/^(prix|tarifs?|combien|c est combien|quel prix|le prix|بشحال|chhal|price|prices)$/.test(q))
      return answer('price','Pour quel fruit, légume ou aromate voulez-vous le prix ? Exemple : « tomate » ou « menthe ».','Which fruit, vegetable or herb should I check?','شنو هو المنتوج اللي بغيتي تعرف الثمن ديالو؟');
    if(/^(quels |les |vos |show me )?(produits|products|fruits|legumes|herbes|catalogue|catalog)( sont)?( disponibles| available| frais)?$/.test(q))
      return answer('catalogue','Le catalogue regroupe les fruits, légumes et herbes. Choisissez une catégorie ou donnez-moi un nom pour comparer les variétés et les prix.','Browse fruit, vegetables and herbs, or type a name to compare varieties and prices.','كاينين الفواكه والخضر والأعشاب. عطيني اسم المنتوج باش نقارن ليك الأثمنة.');
    if(/\d{7}|@|(?:\d\s*){8}/.test(q)||input.includes('@'))return answer('contact','Gardez vos coordonnées privées. Utilisez le bouton de contact pour écrire à l’équipe.','Keep personal details private. Contact the team directly.','ما تشاركش معلوماتك الشخصية هنا. تواصل مع الفريق فالخاص.');
    return null;
  }
  const aliases={maticha:'tomate',tomato:'tomate',tomatoes:'tomate',طماطم:'ماطيشة',btata:'بطاطا',potato:'بطاطا',potatoes:'بطاطا',mint:'menthe',na3na3:'menthe',carrots:'carotte',carrot:'carotte',banana:'banane',bananas:'banane',onions:'oignon',onion:'oignon',lemons:'citron',apples:'pomme',apple:'pomme'};
  function match(question,list){
    const words=s=>norm(s).split(' ').map(w=>aliases[w]||w.replace(/s$/,'')).filter(w=>w.length>=3&&!/^(des|par|avec|les|une|pour|dan|extra|prix|kilo|frais|beldi|fruit|legume|pack|caisse|carton|the|and|what|you|from|disponible|produit|herbe)$/.test(w));
    const asked=words(question);
    if(!asked.length||/recette|repas|couscous|salade|tajine|smoothie|recipe|soup/.test(norm(question)))return [];
    const found=[];
    for(const p of list){
      const names=words(p.n+' '+(p.no||''));
      if(names.includes('terre')&&asked.includes('pomme')&&!asked.includes('terre'))continue;
      if(asked.includes('terre')&&!names.includes('terre'))continue;
      const score=asked.filter(w=>names.includes(w)).length;
      if(score)found.push({p,score});
    }
    found.sort((a,b)=>b.score-a.score||Number(b.p.u==='kg')-Number(a.p.u==='kg'));
    return found.slice(0,6).map(({p})=>({nom:p.n,unite:p.u,prix:p.p>0?p.p:null,available:p.dispo}));
  }
  Object.assign(scenarios,{route,match,say});
})(ShopScenarios);
