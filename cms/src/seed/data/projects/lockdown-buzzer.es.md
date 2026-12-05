Durante el confinamiento por la COVID-19, mis amigos y yo nos reuníamos por videollamada y jugábamos juntos a varios juegos en línea. Organizamos un concurso virtual y necesitábamos alguna forma de saber quién respondía primero. Esa fue la inspiración para crear este sistema de pulsadores, que permitía a los jugadores "pulsar" en cuanto sabían la respuesta a la pregunta.

Solo tenía unos días para implementar el sistema, así que tomé algunos atajos. Por ejemplo, la API guarda todo en memoria (en lugar de usar una base de datos), porque era mucho más rápido de implementar, a costa de la escalabilidad. Aun así, la decisión mereció la pena, ya que el sistema solo estaba pensado para que lo usaran unas pocas personas a la vez.

Los requisitos principales del sistema eran que fuera sencillo invitar a jugadores a una sala, que fuera intuitivo, que registrara y mostrara el orden en que los jugadores pulsaban y la diferencia de tiempo entre ellos, y que el creador de la sala pudiera sumar y restar puntos a los jugadores según acertaran o no.

Una función que sería útil añadir, y que descubrimos al usar el sistema durante un concurso en el confinamiento, es un límite de tiempo configurable para responder después de pulsar, para evitar que alguien pulse antes de saber la respuesta.
