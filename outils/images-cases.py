#!/usr/bin/env python3
"""Mise en images des cases à partir de leurs films : quels plans, à quel endroit, avec quel texte alternatif.
  python3 outils/images-cases.py liste <coupes.txt>   -> plans à extraire (nom|id|type|début|durée), pour ffmpeg
  python3 outils/images-cases.py page                 -> insère les images dans outils/base-accueil.html (rejouable)
Après chaque section du case, des lignes : F = pleine largeur, 2 = paire, 3 = trio, V3/V4 = verticales. « v12.0 » = extrait animé pris dans le plan à 12 s, « 12.0 » = image fixe."""
import re, sys, pathlib
P = {
'nikita': [
 [('F', ('v21.0', 'Trois collègues contemplent l’affiche faite sans agence')), ('2', ('1.0', 'L’affiche générée à l’écran'), ('31.0', 'Les ventes en baisse sur un ordinateur, la nuit'))],
 [('F', ('v47.0', 'L’équipe de Nikita autour de la table, dans les vrais bureaux')), ('2', ('39.0', 'Le nuancier de couleurs'), ('49.0', 'Croquis, notes et maquettes du produit')), ('2', ('37.0', 'La maquette blanche de la boîte'), ('57.8', 'Le produit et sa présentation en magasin')), ('F', ('v61.0', 'Une cliente devant le rayon du nouveau produit'))],
 [('2', ('35.0', 'La salle de réunion, bleue et froide'), ('69.0', 'La même salle, chaude et dorée')), ('F', ('v73.0', 'Deux membres de l’agence penchés sur un carnet')), ('2', ('83.0', 'L’appel à Nikita sur un téléphone'), ('87.0', 'L’accueil à l’agence'))]],
'elba': [
 [('F', ('v4.4', 'Le saphir dans son écrin')), ('2', ('1.8', 'Une main gantée présente l’écrin'), ('v6.1', 'L’intérieur de la pierre, facettes bleues et or'))],
 [('F', ('v8.9', 'L’arche elba posée sur les nuages')), ('2', ('23.3', 'Un sac bleu sur les nuages'), ('26.4', 'Une bague au saphir')), ('2', ('27.6', 'Un flacon de parfum bleu et or'), ('28.8', 'Une bouteille de champagne bleue et or')), ('F', ('v36.3', 'L’atelier ouvert sur le ciel'))],
 [('F', ('v12.0', 'Une ville bleue sous un ciel rose')), ('3', ('20.8', 'La tour Eiffel en bleu cobalt'), ('45.7', 'Un designer au travail devant la Grand-Place'), ('49.9', 'La gravure d’un flacon')), ('2', ('51.8', 'La boutique et sa cabine à parfum'), ('54.1', 'Une cliente ferme les yeux'))]],
'fid': [
 [('F', ('v2.5', 'Le siège de FID-Manager à la tombée du jour')), ('2', ('6.0', 'Les deux agents devant la porte blindée'), ('10.9', 'L’entrée dans la salle de contrôle'))],
 [('F', ('v30.3', 'Le personnage animé et l’acteur dans la salle de contrôle')), ('2', ('15.5', 'La télécommande à téléporter'), ('22.1', 'Gros plan de l’agent animé')), ('F', ('v113.1', 'Les deux agents sur le toit, au lever du soleil')), ('2', ('148.0', 'Les agents dans l’hélicoptère'), ('163.8', 'L’agent animé en chute libre')), ('F', ('v172.9', 'La descente en parachute'))],
 [('2', ('184.6', 'L’arrivée sur le toit du Kinepolis'), ('194.9', 'Le rayon de téléportation se déclenche')), ('F', ('v198.0', 'Le rayon traverse le ciel au-dessus du cinéma')), ('2', ('235.1', 'Un expert se matérialise'), ('281.5', 'Les agents sur la scène du Tech-Day')), ('F', ('v252.0', 'La salle et la scène du Tech-Day'))]],
'smits': [
 [('V3', ('10.5', 'Le papa entre dans la pharmacie décorée pour Noël'), ('v18.5', 'Smithy fait un clin d’œil'), ('15.3', 'Smithy derrière son comptoir'))],
 [('V4', ('2.3', 'La maman devant le miroir de la salle de bain'), ('v6.2', 'Les pas sur le trottoir mouillé'), ('19.3', 'Le coffret au ruban rouge'), ('20.2', 'Le papa repart avec le cadeau')), ('V3', ('21.2', 'Le cadeau remis en famille'), ('v25.4', 'Le couple s’enlace'), ('v27.9', 'La croix verte sous la pluie'))],
 [('V3', ('30.4', 'Le papa bâille sous son parapluie'), ('33.4', 'Le papa épuisé, accoudé au comptoir'), ('v35.6', 'Smithy l’écoute'))]],
'arkopharma': [
 [('F', ('v8.5', 'La rue sous la pluie, vue des toits')), ('2', ('22.3', 'Le pharmacien devant sa pharmacie fermée'), ('12.1', 'Le pharmacien trempé')), ('2', ('30.7', 'Le pharmacien seul dans l’officine'), ('61.9', 'Une cliente mécontente'))],
 [('F', ('v95.4', 'Noémie entre, la lumière avec elle')), ('2', ('108.8', 'Noémie, d’Arkopharma'), ('v119.0', 'La valise s’ouvre')), ('F', ('v132.1', 'Les plantes courent sur le sol de la pharmacie')), ('2', ('145.4', 'La pharmacienne lève les yeux vers les fleurs'), ('148.1', 'Les passants devant la vitrine illuminée'))],
 [('2', ('77.3', 'La pharmacienne dans la lumière bleue du matin'), ('164.0', 'La même, dans la lumière dorée')), ('F', ('v186.7', 'Les trois personnages face à la porte')), ('2', ('198.9', 'La pharmacie retrouvée'), ('224.0', 'Le soleil se couche sur les toits')), ('F', ('v248.3', 'Une pousse verte entre deux pavés'))]],
'baudouin': [
 [('F', ('v39.9', 'La maison de briques, un matin d’automne')), ('2', ('6.4', 'Le dirigeant en costume dans le couloir'), ('11.5', 'Il déboutonne sa veste'))],
 [('2', ('29.8', 'Il se tourne vers la porte'), ('42.2', 'Il quitte la maison avec son compagnon de route')), ('F', ('v59.8', 'La montgolfière rouge décolle')), ('2', ('48.7', 'Tous deux s’éloignent dans l’allée'), ('73.4', 'La nacelle au-dessus des arbres')), ('F', ('v83.2', 'Les deux personnages dans la nacelle'))],
 [('2', ('52.6', 'Une phrase de l’invitation à l’écran'), ('56.3', 'Les fleurs du jardin')), ('F', ('v93.3', 'La montgolfière s’éloigne dans le ciel'))]],
'rall': [
 [('V3', ('0.4', 'Le ballon au pied'), ('v2.0', 'La mascotte jongle'), ('v4.2', 'Le ballon sur la tête'))],
 [('V4', ('3.2', 'Gros plan sur le regard'), ('4.9', 'La mascotte suit le ballon des yeux'), ('5.5', 'La surprise'), ('v6.8', 'La mascotte au milieu de la vaisselle cassée'))]],
'sorcery': [
 [('F', ('v5.1', 'Le logo en deux rubans pliés, en 3D')), ('2', ('8.5', 'Les angles de construction du logo'), ('11.9', 'La zone de protection du logo'))],
 [('2', ('v19.4', 'Le bleu électrique'), ('v22.4', 'Le vert clair')), ('2', ('v24.6', 'Le violet'), ('27.2', 'Le bleu nuit')), ('F', ('v33.0', 'L’alphabet Urbanist en perspective')), ('2', ('30.2', 'La typographie Urbanist'), ('36.4', 'Titres et textes en situation'))],
 [('F', ('v39.8', 'Le ruban répété devient une surface')), ('2', ('v43.3', 'Le ruban se décline'), ('v46.6', 'Les fragments se dispersent')), ('F', ('58.8', 'Le logo Sorcery Systems'))]],
'laforge': [
 [('F', ('58.5', 'Le logo La Forge en jaune sur vert')), ('2', ('v4.9', 'Le F se dessine'), ('8.1', 'Le logo et sa zone de protection'))],
 [('2', ('11.4', 'Les quatre versions du logo'), ('21.1', 'Les couleurs de la marque')), ('F', ('v27.8', 'La typographie Newake en grand')), ('2', ('24.4', 'Les typographies Newake et Be Vietnam'), ('30.6', 'La typographie manuscrite Zonas'))],
 [('F', ('v33.7', 'Le F sert de cadre à une photo')), ('2', ('37.8', 'L’offre d’essai d’une semaine'), ('46.2', 'L’affiche avec un boxeur')), ('2', ('v40.2', 'Le motif construit avec le F'), ('42.9', 'Les formats pour les réseaux sociaux')), ('F', ('49.4', 'L’identité complète en une planche'))]],
'aurobindo': [
 [('2', ('0.6', 'L’enfant malade sur le canapé'), ('3.1', 'La mère et son fils chez le médecin'))],
 [('2', ('14.9', 'La mère sort avec l’ordonnance'), ('7.9', 'Une cliente à la pharmacie')), ('3', ('28.2', 'La recherche en laboratoire'), ('29.4', 'Le contrôle d’un comprimé au pied à coulisse'), ('32.3', 'Une technicienne en tenue stérile')), ('2', ('v33.4', 'La ligne de production vue d’en haut'), ('30.9', 'Les équipes du laboratoire')), ('3', ('37.2', 'Le contrôle des plaquettes'), ('39.4', 'Le site de production'), ('41.8', 'Le chargement du camion')), ('2', ('44.1', 'Le médicament remis au comptoir'), ('48.3', 'La mère et son fils, guéri, dans la rue'))]],
'arkoesp': [
 [('F', ('v7.3', 'La rue et la farmacia au soleil')), ('2', ('0.7', 'La ville au petit matin'), ('11.2', 'Elena passe devant les boutiques'))],
 [('F', ('v23.4', 'Elena entre, un peu gênée')), ('2', ('22.3', 'Lucie, la pharmacienne'), ('33.1', 'Elena lit le guide des plantes')), ('F', ('v37.8', 'La rue le lendemain')), ('2', ('42.5', 'Elena revient à la pharmacie'), ('47.6', 'Elena retrouve le sourire')), ('F', ('v55.0', 'Les clients devant la farmacia'))]],
'supercan': [
 [('F', ('v5.7', 'Les frigos du night shop')), ('2', ('0.3', 'La station-service sous la pluie'), ('1.2', 'La vitrine du night shop'))],
 [('F', ('v8.5', 'Les canettes dans le frigo')), ('2', ('13.3', 'La canette au milieu de la foule'), ('26.2', 'La canette fend la foule')), ('2', ('19.2', 'La canette aux platines'), ('21.0', 'La canette vue du ciel')), ('F', ('v28.0', 'Un client ouvre la porte du frigo'))],
 [('2', ('15.0', 'Les autres canettes n’y croient pas'), ('36.0', 'Le frigo sans elle')), ('2', ('10.1', 'La canette sous la mousse'), ('11.8', 'Son sourire en gros plan')), ('F', ('v32.2', 'La canette seule sur fond rouge'))]],
'delforge': [
 [('V3', ('v1.5', 'La forêt et ses fleurs'), ('6.3', 'La lumière sur la peau'), ('7.5', 'Un visage qui respire le parfum'))],
 [('V4', ('v8.7', 'Le parfum vaporisé'), ('9.9', 'Une goutte sur la peau'), ('v11.4', 'Le flacon Carré Blanc'), ('v13.7', 'Une silhouette dans la lumière'))]],
'loophole': [
 [('F', ('v1.9', 'La créature se réveille au fond des abysses')), ('2', ('5.5', 'La créature à la crête rouge'), ('8.2', 'La créature face aux roches noires'))],
 [('F', ('v10.0', 'Elle nage dans la forêt rose')), ('2', ('14.7', 'La créature entre les tentacules lumineux'), ('v16.5', 'La forêt rose')), ('F', ('v12.2', 'Une mâchoire géante derrière elle'))]],
'sayki': [
 [('V3', ('v1.1', 'La cour de l’école sous la pluie'), ('6.0', 'La cassette sur le sol mouillé'), ('17.6', 'Le personnage de la série'))],
 [('V4', ('9.4', 'Il ramasse la cassette'), ('11.5', 'Le baladeur entre ses mains'), ('21.5', 'Gros plan sous la capuche'), ('24.6', 'Il s’éloigne')), ('V3', ('v43.4', 'La chambre sous les toits'), ('46.2', 'La chambre vue d’en haut'), ('v53.8', 'Allongé sous la fenêtre de toit')), ('V4', ('74.2', 'Le logo peint, première lettre'), ('75.2', 'Le pinceau dessine le K'), ('78.6', 'Le titre de la série'), ('80.0', 'L’ordinateur éteint'))]],
'sayki2': [
 [('V3', ('v3.2', 'Seul sur le terrain de basket'), ('9.0', 'Dans sa chambre'), ('14.1', 'Allongé sur son lit'))],
 [('V4', ('16.0', 'Prêt à tirer'), ('19.6', 'Le tir'), ('20.8', 'Le ballon dans l’anneau'), ('26.5', 'Le terrain vu du panier')), ('V3', ('v30.5', 'Il dribble devant les maisons de briques'), ('41.0', 'Son regard'), ('v22.6', 'Le ballon entre les mains'))]],
'ikari': [
 [('F', ('v7.3', 'Le guerrier entre dans les ruines')), ('2', ('0.8', 'La tour dans la brume'), ('3.6', 'Les colonnes en ruine'))],
 [('F', ('v12.0', 'Le masque du guerrier')), ('2', ('15.3', 'Le guerrier entouré d’éclairs'), ('19.2', 'Le corps à corps')), ('2', ('27.1', 'L’attaque de l’ombre'), ('v31.0', 'Un camp en bleu, l’autre en rose')), ('F', ('v33.4', 'Le poing géant de l’ombre')), ('2', ('38.1', 'Le bouclier d’énergie'), ('46.0', 'L’explosion')), ('F', ('v54.0', 'La tour après le combat'))]],
'ascension': [
 [('F', ('v1.6', 'Le visage de l’enfant')), ('2', ('6.9', 'L’enfant dans les ruines de Bruxelles'), ('v11.9', 'Son bras mécanique'))],
 [('F', ('v17.0', 'L’enfant face à l’Atomium en ruine')), ('2', ('20.6', 'Un pas dans la poussière'), ('v24.3', 'L’enfant au pied d’une sphère')), ('F', ('v31.0', 'La montée à l’intérieur'))]],
'iam': [
 [('F', ('v5.0', 'Un cavalier seul sous le ciel rouge')), ('2', ('2.7', 'Le cavalier en armure'), ('11.3', 'Le sabot du cheval dans la poussière'))],
 [('F', ('v16.2', 'La charge des cavaliers')), ('2', ('7.1', 'Le guerrier se retourne'), ('18.8', 'Un cavalier au galop'))]],
'reveal': [
 [('F', ('v1.1', 'Un visage peint, une étincelle verte et une violette'))],
 [('2', ('2.8', 'La ville en noir et blanc, l’explosion de couleur'), ('v3.7', 'La traînée verte et violette')), ('F', ('v7.0', 'Le drapeau à l’encre'))]],
'vocli': [
 [('F', ('v4.2', 'Pierre, le dentiste débordé, au travail')), ('2', ('1.4', 'Pierre vu de l’intérieur d’une bouche'), ('21.6', 'La fuite d’eau au cabinet'))],
 [('F', ('v41.0', 'Le centre de services de Mint au lever du soleil')), ('2', ('52.3', 'La gestion prise en charge'), ('45.1', 'L’équipe du centre de services'))],
 [],
 [('F', ('v78.2', 'Grégory traverse le hall de la clinique')), ('2', ('84.2', 'Le scanner dentaire'), ('88.9', 'Pierre, de nouveau penché sur son patient'))]],
}
VERT = {'smits', 'rall', 'delforge', 'sayki', 'sayki2'}
nom = lambda i, t: f"cas-{i}-{t.lstrip('v').replace('.', '_')}" + ('v' if t[0] == 'v' else '')
if __name__ == '__main__' and sys.argv[1] == 'liste':
    C = {l.split(':')[0]: [float(x) for x in l.split(':')[1].split()] for l in open(sys.argv[2])}
    for i, secs in P.items():
        for s in secs:
            for r in s:
                for t, _ in r[1:]:
                    x = float(t.lstrip('v'))
                    if t[0] != 'v': print(f'{nom(i,t)}|{i}|i|{x}|0|{r[0]}'); continue
                    c = [0] + C[i] + [9999]; a = max(k for k in c if k <= x); b = min(k for k in c if k > x)
                    a, b = a + .06, b - .08
                    if b - a > 5: b = max(a + 5, min(b, x + 4.6))
                    if b - (x - .4) >= 2.2: a = max(a, x - .4)   # on part du plan installé, pas de son fondu d'entrée
                    if i == 'reveal': a, b = max(0, x - 1.2), x + 1.2   # montage très rapide : l'extrait traverse les coupes
                    if b - a < 1.4: print(f'{nom(i,t)}|{i}|i|{x}|0|{r[0]}'); continue   # plan trop court pour tourner en boucle : image fixe
                    print(f'{nom(i,t)}|{i}|v|{a:.3f}|{min(5, b-a):.3f}|{r[0]}|{a if x - a < .5 else x}')
if __name__ == '__main__' and sys.argv[1] == 'page':
    from PIL import Image
    R = pathlib.Path(__file__).resolve().parent; A = R.parent / 'public/assets'; f = R / 'base-accueil.html'; s = f.read_text(encoding='utf-8')
    def m(i, t, alt):
        n = nom(i, t); w, h = Image.open(A / f'{n}.jpg').size
        if (A / f'{n}.mp4').exists(): return f'<figure class="cs-m"><video muted loop playsinline preload="none" poster="/assets/{n}.jpg" data-cas="/assets/{n}.mp4" aria-label="{alt}"></video></figure>'
        return f'<figure class="cs-m"><img src="/assets/{n}.jpg" alt="{alt}" loading="lazy" decoding="async" width="{w}" height="{h}"></figure>'
    K = {'2': 'cs-2', '3': 'cs-3', 'V3': 'cs-3 cs-v', 'V4': 'cs-4 cs-v'}
    for i, secs in P.items():
        q = re.search(r'(?s)(<template id="st-%s">\n)(.*?)(</template>)' % i, s); t = re.sub(r'(?s)<!--film-->.*?<!--/film-->\n', '', q[2])
        parts = re.findall(r'(?s)<section class="cs-t">.*?</section>\n?', t); assert len(parts) == len(secs), (i, len(parts), len(secs))
        for p, rows in zip(parts, secs):
            if not rows: continue
            g = ''.join((m(i, *r[1]) if r[0] == 'F' else f'<div class="{K[r[0]]}">' + ''.join(m(i, *x) for x in r[1:]) + '</div>') + '\n' for r in rows)
            t = t.replace(p, p.rstrip('\n') + '\n<!--film--><div class="cs-g%s">\n%s</div><!--/film-->\n' % (' is-large' if i == 'nikita' else '', g), 1)
        s = s[:q.start()] + q[1] + t + q[3] + s[q.end():]
    f.write_text(s, encoding='utf-8'); print(len(P), 'cases mis en images')
