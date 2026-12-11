// Base de datos de códigos CIE-10 y medicamentos.
// Para agregar un medicamento, sumá una línea a MEDICAMENTOS:
//   ['Principio activo', 'Marca 1, Marca 2', 'Para qué sirve', 'CODIGO1 CODIGO2', 'Nota opcional'],
// El primer código es el recomendado; los demás son alternativas.
(function (root) {
  'use strict';

  // Códigos de la lista del trabajo
  const CODIGOS_PROPIOS = {
    I10: 'Hipertensión esencial (primaria)',
    R42: 'Mareo y desvanecimiento',
    M150: '(Osteo)artrosis primaria generalizada',
    F412: 'Trastorno mixto de ansiedad y depresión',
    R520: 'Dolor agudo',
    H571: 'Dolor ocular',
    A499: 'Infección bacteriana, no especificada',
    E56: 'Otras deficiencias de vitaminas',
    J20: 'Bronquitis aguda',
    E039: 'Hipotiroidismo, no especificado',
    H168: 'Otras queratitis',
    K297: 'Gastritis, no especificada',
    G43: 'Migraña',
    L23: 'Dermatitis alérgica de contacto',
    E780: 'Hipercolesterolemia pura',
    T784: 'Alergia no especificada',
    N946: 'Dismenorrea, no especificada',
    R11: 'Náusea y vómito',
    E568: 'Deficiencia de otras vitaminas',
    R51: 'Cefalea',
    Y555: 'Efectos adversos de drogas contra el resfriado común',
    G40: 'Epilepsia',
    N228: 'Cálculo de las vías urinarias en otras enfermedades clasificadas en otra parte',
    M19: 'Otras artrosis',
    N390: 'Infección de vías urinarias, sitio no especificado',
    R568: 'Otras convulsiones y las no especificadas',
    F20: 'Esquizofrenia',
    R252: 'Calambres y espasmos',
    M199: 'Artrosis, no especificada',
    J40: 'Bronquitis, no especificada como aguda o crónica',
    F067: 'Trastorno cognoscitivo leve',
    H813: 'Otros vértigos periféricos',
    E232: 'Diabetes insípida',
    I49: 'Otras arritmias cardíacas',
    I499: 'Arritmia cardíaca, no especificada',
    M545: 'Lumbago no especificado',
    M544: 'Lumbago con ciática',
  };

  // Códigos CIE-10 que NO están en la lista del trabajo (se muestran marcados)
  const CODIGOS_EXTRA = {
    E114: 'Diabetes mellitus tipo 2, con complicaciones neurológicas',
    E119: 'Diabetes mellitus tipo 2, sin complicaciones',
    G629: 'Polineuropatía, no especificada',
    E538: 'Deficiencia de otras vitaminas del grupo B',
    E559: 'Deficiencia de vitamina D, no especificada',
    G470: 'Trastornos del inicio y mantenimiento del sueño (insomnio)',
    H041: 'Otros trastornos de la glándula lagrimal (ojo seco)',
    H409: 'Glaucoma, no especificado',
    I251: 'Enfermedad aterosclerótica del corazón',
    I48: 'Fibrilación y aleteo auricular',
    J449: 'Enfermedad pulmonar obstructiva crónica, no especificada',
    J459: 'Asma, no especificada',
    K590: 'Constipación',
    M810: 'Osteoporosis postmenopáusica',
    N200: 'Cálculo del riñón',
    N40: 'Hiperplasia de la próstata',
  };

  const OJO_DIABETES = 'No uses E232: es diabetes insípida, no diabetes mellitus.';

  const MEDICAMENTOS = [
    // Presión arterial
    ['Losartán', 'Losacor, Cozaarex, Loplac, Paxon', 'Antihipertensivo', 'I10'],
    ['Losartán + hidroclorotiazida', 'Losacor D, Loplac D, Paxon D', 'Antihipertensivo con diurético', 'I10'],
    ['Valsartán', 'Diovan, Sarval', 'Antihipertensivo', 'I10'],
    ['Telmisartán', 'Micardis', 'Antihipertensivo', 'I10'],
    ['Candesartán', 'Atacand', 'Antihipertensivo', 'I10'],
    ['Olmesartán', 'Olmetec', 'Antihipertensivo', 'I10'],
    ['Irbesartán', 'Aprovel', 'Antihipertensivo', 'I10'],
    ['Enalapril', 'Lotrial, Renitec, Glioten', 'Antihipertensivo', 'I10'],
    ['Ramipril', 'Tritace', 'Antihipertensivo', 'I10'],
    ['Lisinopril', 'Zestril', 'Antihipertensivo', 'I10'],
    ['Amlodipina', 'Amlodipino, Amloc, Terloc', 'Antihipertensivo (bloqueante cálcico)', 'I10'],
    ['Nifedipina', 'Nifedipino, Adalat', 'Antihipertensivo (bloqueante cálcico)', 'I10'],
    ['Hidroclorotiazida', '', 'Diurético / antihipertensivo', 'I10'],
    ['Clortalidona', '', 'Diurético / antihipertensivo', 'I10'],
    ['Furosemida', 'Lasix', 'Diurético', 'I10'],
    ['Espironolactona', 'Aldactone', 'Diurético', 'I10'],
    ['Metildopa', 'Aldomet', 'Antihipertensivo', 'I10'],

    // Corazón
    ['Atenolol', 'Prenormine', 'Betabloqueante: presión y arritmias', 'I10 I499'],
    ['Bisoprolol', 'Concor', 'Betabloqueante: presión y arritmias', 'I10 I499'],
    ['Carvedilol', 'Dilatrend', 'Betabloqueante: presión y corazón', 'I10 I499'],
    ['Nebivolol', 'Nebilet', 'Betabloqueante', 'I10 I499'],
    ['Metoprolol', 'Lopresor', 'Betabloqueante: presión y arritmias', 'I10 I499'],
    ['Propranolol', 'Inderal', 'Betabloqueante: presión, arritmias, prevención de migraña', 'I10 I499 G43'],
    ['Amiodarona', 'Atlansil', 'Antiarrítmico', 'I499 I49'],
    ['Propafenona', 'Normorytmin', 'Antiarrítmico', 'I499 I49'],
    ['Flecainida', 'Tambocor', 'Antiarrítmico', 'I499 I49'],
    ['Digoxina', 'Lanicor', 'Arritmias e insuficiencia cardíaca', 'I499 I49'],
    ['Apixabán', 'Eliquis', 'Anticoagulante', 'I48 I499', 'El código depende de por qué está anticoagulado: confirmar.'],
    ['Rivaroxabán', 'Xarelto', 'Anticoagulante', 'I48 I499', 'El código depende de por qué está anticoagulado: confirmar.'],
    ['Acenocumarol', 'Sintrom', 'Anticoagulante', 'I48 I499', 'El código depende de por qué está anticoagulado: confirmar.'],
    ['Aspirina (dosis baja)', 'Aspirinetas, Aspirina Prevent, Ácido acetilsalicílico', 'Antiagregante plaquetario', 'I251'],
    ['Clopidogrel', 'Plavix', 'Antiagregante plaquetario', 'I251'],

    // Mareo y vértigo
    ['Betahistina', 'Microser', 'Vértigo y mareos', 'H813 R42'],
    ['Cinarizina', 'Stugeron', 'Mareos y vértigo', 'R42 H813'],
    ['Flunarizina', 'Sibelium', 'Vértigo y prevención de migraña', 'H813 G43 R42'],
    ['Dimenhidrinato', 'Dramamine', 'Mareos y náuseas', 'R42 R11'],

    // Dolor, artrosis y columna
    ['Paracetamol', 'Tafirol, Termofren, Acetaminofeno', 'Analgésico y antifebril', 'R520 R51'],
    ['Dipirona', 'Novalgina, Metamizol', 'Analgésico y antifebril', 'R520 R51'],
    ['Ibuprofeno', 'Ibupirac, Actron', 'Antiinflamatorio y analgésico', 'R520 M199 N946 R51'],
    ['Diclofenac', 'Voltaren, Oxa, Diclofenaco', 'Antiinflamatorio', 'M199 R520 M545'],
    ['Naproxeno', 'Naprux', 'Antiinflamatorio', 'M199 R520 N946'],
    ['Meloxicam', 'Mobic', 'Antiinflamatorio para artrosis', 'M199 M150 M19'],
    ['Celecoxib', 'Celebrex', 'Antiinflamatorio para artrosis', 'M199 M150 M19'],
    ['Etoricoxib', 'Arcoxia', 'Antiinflamatorio para artrosis', 'M199 M150 R520'],
    ['Aceclofenac', 'Bristaflam', 'Antiinflamatorio para artrosis', 'M199 R520'],
    ['Ketorolac', 'Dolten, Sinalgico', 'Analgésico potente', 'R520'],
    ['Clonixinato de lisina', 'Dorixina', 'Analgésico', 'R520 R51 N946'],
    ['Tramadol', 'Tramal, Calmador', 'Analgésico opioide', 'R520 M545'],
    ['Diacereína', '', 'Artrosis', 'M150 M199 M19'],
    ['Glucosamina + condroitín', 'Glucosamina, Condroitín', 'Artrosis (cartílago)', 'M150 M199 M19'],
    ['Pregabalina', 'Lyrica', 'Dolor neuropático', 'M544 R520', 'También se usa en epilepsia y ansiedad.'],
    ['Gabapentina', 'Neurontin', 'Dolor neuropático y epilepsia', 'M544 G40 R520'],
    ['Ciclobenzaprina', '', 'Relajante muscular', 'M545 R252'],
    ['Pridinol', '', 'Relajante muscular', 'R252 M545'],
    ['Tiocolchicósido', '', 'Relajante muscular', 'M545 R252'],
    ['Magnesio', 'Citrato de magnesio', 'Calambres', 'R252'],

    // Ansiedad, depresión y sueño
    ['Sertralina', 'Zoloft', 'Antidepresivo / ansiolítico', 'F412'],
    ['Escitalopram', 'Lexapro', 'Antidepresivo / ansiolítico', 'F412'],
    ['Citalopram', '', 'Antidepresivo', 'F412'],
    ['Fluoxetina', 'Prozac, Foxetin', 'Antidepresivo', 'F412'],
    ['Paroxetina', 'Aropax', 'Antidepresivo / ansiolítico', 'F412'],
    ['Venlafaxina', 'Efexor', 'Antidepresivo', 'F412'],
    ['Duloxetina', 'Cymbalta', 'Antidepresivo y dolor crónico', 'F412 R520'],
    ['Mirtazapina', 'Remeron', 'Antidepresivo', 'F412 G470'],
    ['Trazodona', '', 'Antidepresivo / sueño', 'F412 G470'],
    ['Amitriptilina', 'Tryptanol', 'Antidepresivo, dolor crónico, migraña', 'F412 R520 G43'],
    ['Alprazolam', 'Alplax', 'Ansiolítico', 'F412'],
    ['Clonazepam', 'Rivotril', 'Ansiolítico y anticonvulsivo', 'F412 G40'],
    ['Lorazepam', 'Trapax', 'Ansiolítico', 'F412'],
    ['Bromazepam', 'Lexotanil', 'Ansiolítico', 'F412'],
    ['Diazepam', 'Valium', 'Ansiolítico y relajante muscular', 'F412 R252 R568'],
    ['Zolpidem', 'Somit', 'Insomnio', 'G470 F412'],

    // Antipsicóticos y memoria
    ['Risperidona', 'Risperdal', 'Antipsicótico', 'F20'],
    ['Quetiapina', 'Seroquel', 'Antipsicótico', 'F20 F412', 'A dosis bajas suele indicarse para sueño o ansiedad: confirmar.'],
    ['Olanzapina', 'Zyprexa', 'Antipsicótico', 'F20'],
    ['Haloperidol', 'Halopidol', 'Antipsicótico', 'F20'],
    ['Clozapina', 'Lapenax', 'Antipsicótico', 'F20'],
    ['Aripiprazol', 'Abilify', 'Antipsicótico', 'F20'],
    ['Levomepromazina', 'Nozinan', 'Antipsicótico / sedante', 'F20'],
    ['Memantina', 'Akatinol', 'Memoria / deterioro cognitivo', 'F067'],
    ['Donepecilo', 'Donepezil', 'Memoria / deterioro cognitivo', 'F067'],
    ['Rivastigmina', 'Exelon', 'Memoria / deterioro cognitivo', 'F067'],

    // Epilepsia
    ['Levetiracetam', 'Keppra', 'Anticonvulsivo', 'G40 R568'],
    ['Carbamazepina', 'Tegretol', 'Anticonvulsivo', 'G40 R568'],
    ['Oxcarbazepina', 'Trileptal', 'Anticonvulsivo', 'G40 R568'],
    ['Ácido valproico', 'Valproato, Divalproato, Depakene, Valcote', 'Anticonvulsivo', 'G40 R568'],
    ['Fenitoína', 'Epamin', 'Anticonvulsivo', 'G40 R568'],
    ['Fenobarbital', 'Luminal', 'Anticonvulsivo', 'G40 R568'],
    ['Lamotrigina', 'Lamictal', 'Anticonvulsivo', 'G40 R568'],
    ['Topiramato', 'Topamax', 'Anticonvulsivo y prevención de migraña', 'G40 G43'],

    // Migraña
    ['Sumatriptán', 'Imigran', 'Crisis de migraña', 'G43 R51'],
    ['Eletriptán', 'Relpax', 'Crisis de migraña', 'G43 R51'],
    ['Ergotamina + cafeína', 'Ergotamina, Migral', 'Migraña', 'G43 R51'],

    // Ojos
    ['Moxifloxacina oftálmica', 'Vigamox', 'Antibiótico en gotas para los ojos', 'H168 H571'],
    ['Tobramicina oftálmica', 'Tobrex', 'Antibiótico en gotas para los ojos', 'H168 H571'],
    ['Tobramicina + dexametasona oftálmica', 'Tobradex', 'Antibiótico y antiinflamatorio ocular', 'H168 H571'],
    ['Ganciclovir oftálmico', '', 'Queratitis viral', 'H168'],
    ['Ketorolac oftálmico', '', 'Antiinflamatorio ocular', 'H571'],
    ['Lágrimas artificiales', 'Hialuronato de sodio, Carboximetilcelulosa', 'Ojo seco', 'H041 H571'],
    ['Latanoprost', 'Xalatan', 'Glaucoma', 'H409'],
    ['Timolol oftálmico', 'Timolol', 'Glaucoma', 'H409'],

    // Antibióticos
    ['Amoxicilina', 'Amoxidal', 'Antibiótico', 'A499 J20'],
    ['Amoxicilina + ácido clavulánico', 'Optamox, Clavulox', 'Antibiótico', 'A499 J20 N390'],
    ['Azitromicina', 'Zitromax', 'Antibiótico', 'A499 J20'],
    ['Claritromicina', '', 'Antibiótico', 'A499 J20'],
    ['Cefalexina', '', 'Antibiótico', 'A499 N390'],
    ['Levofloxacina', '', 'Antibiótico', 'A499 N390 J20'],
    ['Ciprofloxacina', 'Ciprofloxacino', 'Antibiótico (muy usado en infección urinaria)', 'N390 A499'],
    ['Norfloxacina', '', 'Antibiótico urinario', 'N390'],
    ['Nitrofurantoína', 'Furadantina', 'Antibiótico urinario', 'N390'],
    ['Fosfomicina', 'Monurol', 'Antibiótico urinario', 'N390'],
    ['Trimetoprima + sulfametoxazol', 'Bactrim', 'Antibiótico', 'A499 N390'],
    ['Doxiciclina', '', 'Antibiótico', 'A499'],
    ['Clindamicina', '', 'Antibiótico', 'A499'],
    ['Metronidazol', 'Flagyl', 'Antibiótico / antiparasitario', 'A499'],

    // Vías urinarias y próstata
    ['Citrato de potasio', '', 'Cálculos urinarios', 'N228 N200'],
    ['Tamsulosina', 'Secotex', 'Próstata; ayuda a expulsar cálculos', 'N40 N228'],
    ['Finasteride', 'Proscar', 'Próstata', 'N40'],

    // Respiratorio
    ['Ambroxol', 'Mucosolvan', 'Mucolítico', 'J20 J40'],
    ['Acetilcisteína', 'Fluimucil', 'Mucolítico', 'J20 J40'],
    ['Bromhexina', 'Bisolvon', 'Mucolítico', 'J20 J40'],
    ['Salbutamol', 'Ventolin', 'Broncodilatador', 'J40 J20 J459'],
    ['Ipratropio', 'Atrovent', 'Broncodilatador', 'J40 J449'],
    ['Budesonida', 'Pulmicort', 'Corticoide inhalado', 'J459 J40'],
    ['Salmeterol + fluticasona', 'Seretide', 'Asma / EPOC', 'J459 J449 J40'],
    ['Tiotropio', 'Spiriva', 'EPOC', 'J449 J40'],

    // Alergia y piel
    ['Loratadina', 'Clarityne', 'Antialérgico', 'T784'],
    ['Desloratadina', 'Aerius', 'Antialérgico', 'T784'],
    ['Cetirizina', '', 'Antialérgico', 'T784'],
    ['Levocetirizina', '', 'Antialérgico', 'T784'],
    ['Fexofenadina', 'Allegra', 'Antialérgico', 'T784'],
    ['Difenhidramina', 'Benadryl', 'Antialérgico', 'T784'],
    ['Meprednisona', 'Deltisona B', 'Corticoide', 'T784 L23', 'Los corticoides orales tienen muchos usos: confirmar el motivo.'],
    ['Betametasona crema', 'Betametasona', 'Corticoide para la piel', 'L23'],
    ['Hidrocortisona crema', 'Hidrocortisona', 'Corticoide para la piel', 'L23'],
    ['Mometasona crema', 'Elocon', 'Corticoide para la piel', 'L23'],
    ['Clobetasol', '', 'Corticoide para la piel', 'L23'],

    // Digestivo
    ['Omeprazol', '', 'Protector gástrico', 'K297'],
    ['Pantoprazol', '', 'Protector gástrico', 'K297'],
    ['Esomeprazol', 'Nexium', 'Protector gástrico', 'K297'],
    ['Lansoprazol', '', 'Protector gástrico', 'K297'],
    ['Famotidina', '', 'Protector gástrico', 'K297'],
    ['Sucralfato', '', 'Protector gástrico', 'K297'],
    ['Metoclopramida', 'Reliveran', 'Náuseas y vómitos', 'R11'],
    ['Domperidona', 'Motilium', 'Náuseas y vómitos', 'R11 K297'],
    ['Ondansetrón', 'Zofran', 'Náuseas y vómitos', 'R11'],
    ['Lactulosa', '', 'Laxante', 'K590'],

    // Ginecológico
    ['Ácido mefenámico', 'Ponstan', 'Dolor menstrual', 'N946 R520'],
    ['Hioscina', 'Buscapina, Butilescopolamina', 'Dolor tipo cólico', 'R520 N946 R252'],

    // Tiroides, colesterol, diabetes, huesos
    ['Levotiroxina', 'T4, Euthyrox', 'Hipotiroidismo', 'E039'],
    ['Atorvastatina', 'Lipitor', 'Colesterol', 'E780'],
    ['Rosuvastatina', 'Crestor', 'Colesterol', 'E780'],
    ['Simvastatina', '', 'Colesterol', 'E780'],
    ['Ezetimibe', '', 'Colesterol', 'E780'],
    ['Fenofibrato', '', 'Triglicéridos / colesterol', 'E780'],
    ['Desmopresina', '', 'Diabetes insípida', 'E232'],
    ['Metformina', 'Glucophage', 'Diabetes tipo 2', 'E119', OJO_DIABETES],
    ['Glibenclamida', '', 'Diabetes tipo 2', 'E119', OJO_DIABETES],
    ['Gliclazida', 'Diamicron', 'Diabetes tipo 2', 'E119', OJO_DIABETES],
    ['Sitagliptina', 'Januvia', 'Diabetes tipo 2', 'E119', OJO_DIABETES],
    ['Empagliflozina', 'Jardiance', 'Diabetes tipo 2', 'E119', OJO_DIABETES],
    ['Dapagliflozina', 'Forxiga', 'Diabetes tipo 2', 'E119', OJO_DIABETES],
    ['Insulina', 'Lantus, Glargina', 'Diabetes', 'E119', OJO_DIABETES],
    ['Alendronato', '', 'Osteoporosis', 'M810'],
    ['Ácido ibandrónico', 'Femorel, Ibandronato', 'Osteoporosis', 'M810'],
    ['Ácido tióctico', 'Biletan, Biletan Forte, Ácido alfa lipoico', 'Neuropatía (también se usa como hepatoprotector)', 'G629 E114', 'El código depende del motivo: confirmar.'],

    // Vitaminas
    ['Complejo B', 'Vitaminas B1 B6 B12', 'Vitaminas del complejo B', 'E56 E568'],
    ['Vitamina B12', 'Cianocobalamina', 'Vitamina B12', 'E568 E56 E538'],
    ['Ácido fólico', '', 'Vitamina B9', 'E568 E56 E538'],
    ['Vitamina D', 'Colecalciferol', 'Vitamina D', 'E56 E559'],
    ['Vitamina C', 'Ácido ascórbico', 'Vitamina C', 'E56 E568'],
    ['Multivitamínico', 'Vitaminas', 'Suplemento vitamínico', 'E56 E568'],
  ].map(([nombre, marcas, uso, codigos, nota]) => ({
    nombre,
    marcas: marcas ? marcas.split(',').map((m) => m.trim()) : [],
    uso,
    codigos: codigos.split(' '),
    nota: nota || '',
  }));

  const data = { CODIGOS_PROPIOS, CODIGOS_EXTRA, MEDICAMENTOS };
  if (typeof module !== 'undefined') module.exports = data;
  else root.DATA = data;
})(this);
