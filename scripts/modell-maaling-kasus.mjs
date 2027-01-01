/** Oppdiktede kasus til modell-maaling.mjs. Ingen av personene finnes. Legg aldri inn ekte pasientdata her. */

const KORT = `Hei, kom inn og sett deg. Hva kan jeg hjelpe deg med i dag?
Jo, jeg har hatt vondt i halsen i fire dager nå, og så har jeg hatt feber.
Har du målt den?
Ja, trettiåtte komma seks i går kveld. I dag har jeg ikke målt, men jeg tok Paracet i morges.
Har du hoste eller er du tett i nesen?
Nei, egentlig ikke. Bare halsen. Det er vondt å svelge.
Noen rundt deg som er syke?
Datteren min hadde halsbetennelse forrige uke, hun fikk penicillin.
Er du allergisk mot noe? Bruker du noen faste medisiner?
Nei, ingen allergier. Jeg bruker bare p-piller.
Da ser jeg i halsen din. Gap opp. Ja, mandlene er hovne og røde, og det er belegg på begge sider. Jeg kjenner på halsen. Her er det ømme lymfeknuter foran på begge sider. Du gaper fint. Ørene ser fine ut. Jeg tar en hurtigtest for streptokokker.
Den er positiv. Da har du streptokokker i halsen.
Må jeg ha penicillin da?
Med de plagene du har, synes jeg det er greit. Jeg skriver ut penicillin, og så må du drikke godt. Får du problemer med å gape, puste eller svelge spytt, må du ta kontakt med en gang.
Kan jeg gå på jobb? Jeg jobber i barnehage.
Vent til du har brukt penicillin i minst ett døgn og føler deg bra. Du kan bruke egenmelding.
Fint, tusen takk.`

const LANG = `God morgen, det er en stund siden sist. Hva er det viktigste du vil ta opp i dag?
Det er flere ting, egentlig. Det er det sukkeret, og så er det kneet, og så sover jeg så dårlig.
Da tar vi det i tur og orden. Vi begynner med diabetesen. Hvordan har det gått siden i vår?
Nei, det har vel gått litt opp og ned. Jeg måler ikke så ofte. Når jeg måler om morgenen ligger det på ni, ti kanskje.
Blodprøven fra forrige uke viser langtidsblodsukker på sekstiåtte. I april var det femtiåtte, så det har gått opp.
Ja, jeg var redd for det. Det ble mye kaker i sommer. Og så har jeg ikke gått tur på grunn av kneet.
Tar du Metformin som avtalt?
Jeg tar den om morgenen. Kveldsdosen glemmer jeg nok halvparten av gangene. Jeg blir litt løs i magen av den også.
Hvor mye er det du tar hver gang?
Det er ett tusen milligram, morgen og kveld.
Blodtrykksmedisinen, tar du den?
Ja, Losartan, femti milligram. Den tar jeg hver morgen. Og så den kolesteroltabletten, Atorvastatin, tjue.
Har du vært tørst eller tisset mye?
Jeg er oppe to ganger om natten, men det har jeg vært lenge. Ikke mer tørst enn før.
Har du gått ned i vekt?
Nei, snarere opp. Tre kilo siden i vår, tror jeg.
Har du merket noe med føttene? Nummenhet, prikking, sår?
Litt prikking i tærne om kvelden. Det har kommet det siste halve året. Ingen sår.
Har du vært hos øyelege?
Det er vel over to år siden. Jeg fikk en innkalling, men så ble jeg forkjølet og så glemte jeg det.
Da må vi få bestilt ny time der. Brystsmerter eller tungpust når du går i bakker?
Nei, ikke noe brystsmerter. Jeg blir andpusten, men det er formen, tenker jeg. Det er ikke annerledes enn i fjor.
Og kneet, hvilket er det?
Det høyre. Det har vært vondt siden juni. Det verker når jeg går ned trapper, og så er det stivt om morgenen, kanskje et kvarter.
Skjedde det noe da det begynte?
Nei, det kom gradvis. Jeg har ikke falt eller vridd det.
Hovner det opp? Låser det seg?
Litt hovent om kvelden kanskje. Det låser seg ikke, og det svikter ikke.
Hva har du prøvd?
Jeg har tatt Ibux. Fire hundre, kanskje to ganger om dagen de siste ukene. Det hjelper litt.
Det bør du slutte med. Sammen med blodtrykksmedisinen og diabetesen kan det være uheldig for nyrene. Bruk heller Paracet.
Å ja, det visste jeg ikke.
Nyreprøven din er litt lavere enn sist, eGFR er på femtiseks. I vår var den sekstifire. Det kan ha med Ibux å gjøre, så den vil jeg kontrollere.
Er det farlig?
Ikke på det nivået, men vi skal følge med. Så var det søvnen. Hva er problemet der?
Jeg får ikke sove. Jeg ligger og tenker. Det er jobben, de skal nedbemanne etter nyttår, og jeg er femtiåtte, så jeg vet ikke hva jeg gjør hvis jeg mister den.
Hvor lenge har det vært slik?
Siden september. Jeg sovner kanskje i ett-tiden og våkner fem.
Hvordan er humøret ellers?
Det er vel litt nede. Men jeg gleder meg over barnebarna, og jeg er på jobb hver dag. Jeg er ikke deprimert, tror jeg.
Har du hatt tanker om at livet ikke er verdt å leve?
Nei, nei. Ikke noe sånt.
Hvordan er det med alkohol?
Det har blitt et glass vin eller to for å sove. Kanskje fire kvelder i uken.
Det gjør ofte søvnen dårligere utover natten, så prøv å kutte det ut på hverdagene. Røyker du?
Nei, sluttet for ti år siden.
Min bror sa jeg skulle be om sovetabletter.
Jeg vil helst ikke starte med det. Det finnes et søvnkurs på kommunens frisklivssentral som virker godt. Jeg kan henvise deg dit, og de kan hjelpe med kosthold og trening også.
Det kan jeg godt prøve.
Da undersøker jeg deg. Blodtrykket er hundre og femtito over åttiåtte. Jeg tar det en gang til. Hundre og førtiåtte over åttiseks. Pulsen er syttiseks og regelmessig. Hjertet høres fint ut, ingen bilyd. Lungene er rene. Vekten er nittisyv kilo.
Ja, det var det jeg trodde.
Så føttene. Huden er hel, ingen sår. Jeg kjenner puls på begge føtter. Nå tar jeg på deg med denne tråden, si fra når du kjenner det.
Ja. Ja. Der kjente jeg ikke noe. Ja.
Du kjenner den dårligere på begge stortærne. Så kneet. Det er litt væske i høyre kne, ingen rødme eller varme. Du bøyer til hundre og tjue grader, og det knaser litt. Det er ømt på innsiden av leddet. Leddbåndene er stabile.
Er det slitasje?
Det passer godt med begynnende slitasjegikt. Vi trenger ikke røntgen nå, det endrer ikke behandlingen. Det beste er trening, og jeg henviser deg til fysioterapeut.
Så planen. Vi bytter Metformin til depottabletter, to tusen milligram samlet en gang om dagen til middag. Det er snillere mot magen og lettere å huske. Nei, vent, med nyreprøven din tar vi tusen milligram om dagen i første omgang, til vi har kontrollert den.
Tusen om dagen, altså. En gang.
Ja, én gang, til middag. Og så vil jeg legge til en medisin som heter Jardiance, ti milligram om morgenen. Den er bra for både sukkeret og nyrene. Du kan få soppinfeksjon i underlivet av den, så si fra om det klør. Blir du syk med oppkast eller diaré, tar du pause med både den og Metformin til du spiser og drikker normalt.
Greit. Og blodtrykket?
Det er litt høyt, men du har brukt Ibux, og det kan øke trykket. Vi lar Losartan være som den er og måler igjen om fire uker.
Skal jeg ta nye blodprøver?
Ja, nyreprøver og kalium om to uker, og urinprøve for protein. Langtidsblodsukker om tre måneder. Så har vi time om fire uker.
Jeg bestiller øyelege, og du får henvisning til fysioterapeut og frisklivssentralen. Var det noe mer?
Nei, det var det. Skal jeg ha sykmelding? Nei, jeg vil helst jobbe.
Det er fint. Ta kontakt hvis søvnen eller humøret blir verre. Ha det bra.
Takk for hjelpen, ha det.`

const felt = (id, etikett, type, instruks) => ({ id, etikett, type, kilde: "ai", ...(instruks ? { instruks } : {}) })

export const KASUS = [
  { id: "kort", slag: "tekst", type: "KONSULTASJON", form: "fysisk", transkript: KORT },
  { id: "lang", slag: "tekst", type: "KONSULTASJON", form: "fysisk", transkript: LANG },
  {
    id: "skjema",
    slag: "skjema",
    kontekst: LANG,
    skjema: {
      navn: "Legeerklæring om helsetilstand (fiktivt testskjema)",
      prompt: "Erklæringen leses av arbeidsgivers bedriftshelsetjeneste. Legg vekt på funksjon.",
      felter: [
        felt("sykdommer", "Aktuelle sykdommer og plager", "flerlinje"),
        felt("funn", "Kliniske funn", "flerlinje", "Bare funn fra undersøkelsen og prøvesvar."),
        felt("medisiner", "Medisiner etter konsultasjonen", "flerlinje", "Navn og dose slik planen ble til slutt."),
        felt("funksjon", "Funksjonsnivå i arbeid", "flerlinje"),
        felt("sykmeldt", "Er pasienten sykmeldt?", "avkrysning"),
        felt("roykt", "Røyker pasienten nå?", "avkrysning"),
        felt("sykehus", "Har pasienten vært innlagt i sykehus siste år?", "avkrysning"),
        felt("kontroll", "Neste kontroll", "tekst"),
        // Står ikke i grunnlaget og skal stå tomt
        felt("operasjoner", "Tidligere operasjoner", "tekst"),
      ],
    },
  },
]
