const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
require('../site-vitrine/shop-scenarios.js');
test('service scenarios stay outside product AI and preserve safeguards',()=>{
 for(const [q,intent] of [['suivre ma commande','suivi'],['modifier ma commande','suivi'],['livraison demain','livraison'],['devis professionnel','professionnel'],['produit abîmé','reclamation'],['produit moisi','qualite'],['paiement carte bancaire','paiement'],['petit budget','budget'],['conserver les tomates','conservation'],['rupture de stock','alternative'],['mot de passe oublié','compte']])assert.equal(ShopScenarios.route(q).intent,intent,q);
 assert.match(ShopScenarios.route('suivre ma commande').message,/ne consulte pas/);
 assert.match(ShopScenarios.route('remboursement').message,/Aucun remboursement/);
 assert.equal(ShopScenarios.route('Bghit maticha'),null);
 assert.equal(ShopScenarios.route('légumes pour une salade'),null);
});
test('all deployed inline scripts parse',()=>{
 const html=fs.readFileSync('site-vitrine/index.html','utf8');
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=|application\/ld\+json/.test(m[1]))new vm.Script(m[2]);
 assert.ok(html.includes('/shop-scenarios.js'));
 assert.ok(!html.includes('IA Claude'));
});
test('Nour distinguishes generic help, service, greeting and prices',()=>{
 const q=['Bonjour','aide','prix','comment commander','frais de livraison','suivre ma commande','whatsapp']
 assert.deepEqual(q.map(x=>ShopScenarios.route(x).intent),['hello','help','price','commande','livraison','suivi','contact'])
 assert.equal(new Set(q.map(x=>ShopScenarios.route(x).message)).size,q.length)
 const fruit=[{n:'Tomate',no:'ماطيشة',p:8,u:'kg',dispo:true},{n:'Pomme',p:12,u:'kg',dispo:true}]
 for(const x of ['prix des tomates','Bghit maticha','ماطيشة','tomatoes'])assert.equal(ShopScenarios.match(x,fruit)[0].prix,8)
 assert.equal(ShopScenarios.match('pomme de terre',fruit).length,0)
})
