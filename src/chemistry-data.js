/* Campioni didattici: geometrie schematiche e nomi controllati, senza ricette di sintesi. */
window.ChemistryData={
 'c-nomenclatura':[
 {name:'Ossido di sodio',formula:'Na₂O',family:'Ossido',note:'Na: +1; O: −2',oxidation:1},
 {name:'Ossido di ferro(II)',formula:'FeO',family:'Ossido',note:'Tradizionale: ossido ferroso',oxidation:2},
 {name:'Ossido di ferro(III)',formula:'Fe₂O₃',family:'Ossido',note:'Tradizionale: ossido ferrico',oxidation:3},
 {name:'Idrossido di sodio',formula:'NaOH',family:'Idrossido',note:'Na⁺ e OH⁻',oxidation:1},
 {name:'Idrossido di calcio',formula:'Ca(OH)₂',family:'Idrossido',note:'Ca²⁺ e due OH⁻',oxidation:2},
 {name:'Acido cloridrico in acqua',formula:'HCl(aq)',family:'Acido',note:'Il composto puro è cloruro di idrogeno',oxidation:1},
 {name:'Acido solforico',formula:'H₂SO₄',family:'Acido',note:'Zolfo con n.o. +6',oxidation:6},
 {name:'Acido nitrico',formula:'HNO₃',family:'Acido',note:'Azoto con n.o. +5',oxidation:5},
 {name:'Cloruro di sodio',formula:'NaCl',family:'Sale',note:'Ioni Na⁺ e Cl⁻',oxidation:1},
 {name:'Carbonato di calcio',formula:'CaCO₃',family:'Sale',note:'Ioni Ca²⁺ e CO₃²⁻',oxidation:2},
 {name:'Solfato di rame(II)',formula:'CuSO₄',family:'Sale',note:'Ioni Cu²⁺ e SO₄²⁻',oxidation:2},
 {name:'Diossido di carbonio',formula:'CO₂',family:'Ossido',note:'Ossido molecolare acido',oxidation:4}
 ],
 'c-funzionali':[
 {name:'Etanolo',formula:'CH₃CH₂OH',family:'Alcol',group:'−OH',note:'Nome tradizionale: alcol etilico'},
 {name:'Metossimetano',formula:'CH₃OCH₃',family:'Etere',group:'−O−',note:'Nome tradizionale: etere dimetilico'},
 {name:'Etanale',formula:'CH₃CHO',family:'Aldeide',group:'−CHO',note:'Nome tradizionale: acetaldeide'},
 {name:'Propanone',formula:'CH₃COCH₃',family:'Chetone',group:'>C=O',note:'Nome tradizionale: acetone'},
 {name:'Acido etanoico',formula:'CH₃COOH',family:'Acido carbossilico',group:'−COOH',note:'Nome tradizionale: acido acetico'},
 {name:'Etanoato di etile',formula:'CH₃COOCH₂CH₃',family:'Estere',group:'−COO−',note:'Nome tradizionale: acetato di etile'},
 {name:'Metanammina',formula:'CH₃NH₂',family:'Ammina',group:'−NH₂',note:'Nome tradizionale: metilammina'},
 {name:'Benzene',formula:'C₆H₆',family:'Aromatico',group:'Anello aromatico',note:'Elettroni π delocalizzati'}
 ],
 'c-biomolecole':[
 {name:'Glucosio',formula:'C₆H₁₂O₆',family:'Carboidrato',note:'Fonte energetica e unità di polisaccaridi'},
 {name:'Triacilglicerolo',formula:'Glicerolo + 3 acidi grassi − 3 H₂O',family:'Lipide',note:'Riserva energetica'},
 {name:'Catena polipeptidica',formula:'Amminoacidi uniti da legami peptidici',family:'Proteina',note:'Enzimi, strutture, trasporto e segnali'},
 {name:'DNA',formula:'Polimero di nucleotidi',family:'Acido nucleico',note:'Conservazione dell’informazione genetica'}
 ],
 'c-isomeria':[
 {name:'Butano e 2-metilpropano',formula:'C₄H₁₀',family:'Isomeria di catena',note:'Stessa formula, connettività differente'},
 {name:'Etanolo e metossimetano',formula:'C₂H₆O',family:'Isomeria di funzione',note:'Alcol ed etere'},
 {name:'cis-2-butene e trans-2-butene',formula:'C₄H₈',family:'Stereoisomeria geometrica',note:'Rotazione impedita attorno al doppio legame'},
 {name:'Coppia speculare dell’acido lattico',formula:'CH₃−CH(OH)−COOH',family:'Enantiomeria',note:'Un carbonio con quattro sostituenti differenti'}
 ]
};
window.MoleculeShapes={
 water:{atoms:[['O',0,0,0],['H',.79069,.61222,0],['H',-.79069,.61222,0]],bonds:[[0,1],[0,2]]},
 carbon:{atoms:[['C',0,0,0],['H',.7,.7,.7],['H',-.7,-.7,.7],['H',-.7,.7,-.7],['H',.7,-.7,-.7]],bonds:[[0,1],[0,2],[0,3],[0,4]]},
 linear:{atoms:[['C',0,0,0],['O',-1.2,0,0],['O',1.2,0,0]],bonds:[[0,1,2],[0,2,2]]},
 trigonal:{atoms:[['B',0,0,0],['F',1.2,0,0],['F',-.6,1.04,0],['F',-.6,-1.04,0]],bonds:[[0,1],[0,2],[0,3]]},
 pyramidal:{atoms:[['N',0,.4,0],['H',1,0,0],['H',-.5,0,.86603],['H',-.5,0,-.86603]],bonds:[[0,1],[0,2],[0,3]]},
 octahedral:{atoms:[['S',0,0,0],['F',1.2,0,0],['F',-1.2,0,0],['F',0,1.2,0],['F',0,-1.2,0],['F',0,0,1.2],['F',0,0,-1.2]],bonds:[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]]},
 square:{atoms:[['Xe',0,0,0],['F',1.2,0,0],['F',-1.2,0,0],['F',0,0,1.2],['F',0,0,-1.2]],bonds:[[0,1],[0,2],[0,3],[0,4]]}
};

ChemistryData["c-nomenclatura"].forEach((r,i)=>r.focus=["Na","Fe","Fe","Na","Ca","H","S","N","Na","Ca","Cu","C"][i]);
