# Usage of the app

##  First setup

### Start frontend

1. Alle Dependencies installieren mit "npm i"
2. Frontend starten mit "npm run dev" 


### Start backend

Vor dem 1. Start muss eine leere Postgres Datenbank vorhanden sein (nur Datenbank, Tables erstellen ist noch nicht notwendig). Die Credentials müssen in die "application.properties" file. 
Diese File ist NICHT im Git gepusht. Sie muss angelegt werden unter: 

water-me-now/backend/src/main/resources/application.properties und muss folgende Inhalte haben: 

Der Ordner "ressources" muss auch extra angelegt werden. 

```
spring.datasource.url=jdbc:postgresql://localhost:DBPORT/plants
spring.datasource.username=DBUSER
spring.datasource.password=DBPASSWORD
spring.jpa.hibernate.ddl-auto=update
#spring.jpa.show-sql=true
spring.jpa.generate-ddl=true
server.port=8888
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect


spring.web.resources.static-locations=file:uploads/
security.jwt.secret-key=JWTKEY

security.jwt.expiration-time=3600000


spring.mail.host=MAILHOST
spring.mail.port=MAILPORT
spring.mail.username=MAILUSER
spring.mail.password=MAILPASSWORT
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
mailadressReceiver=MAILADRESS

spring.mail.properties.mail.debug=true

```
Die Mail-Attribute sind notwendig für den Email-Versand (man kann egal welchen SMTP Provider angeben). 
Der JWT Key muss selbst erzeugt werden (je nach OS anders)


Dann kann man das Backend mit maven starten -> wenn alles geklappt hat sieht man im Terminal "Database connection successfull" und kann im browser die seite aufmachen.
