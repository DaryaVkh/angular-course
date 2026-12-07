import { randEmail, randFirstName } from '@ngneat/falso';
import { Person } from './person.model';

export function generateList(nextId: () => number) {
  const arr: Person[] = [];

  for (let i = 0; i < 50; i++) {
    arr.push({
      id: nextId(),
      email: randEmail(),
      name: randFirstName(),
    });
  }

  return arr;
}
