#include <stdio.h>

EXEC SQL BEGIN DECLARE SECTION;
int id;
char name[50];
EXEC SQL END DECLARE SECTION;

int main() {

    id = 7;

    EXEC SQL CONNECT TO testdb USER postgres;

    EXEC SQL
        SELECT name INTO :name
        FROM kunde
        WHERE kunde.id = :id;

    printf("Name: %s\n", name);

    EXEC SQL DISCONNECT ALL;

    return 0;
}