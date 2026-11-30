import { PARTICIPANT_GENDERS } from "@/config/event";

type PersonPreferences = { name: string; monitaWants?: string[]; monitaAvoids?: string[] };
export type WheelOption = { name: string; liked: boolean; weight: number };

function allowed(giver: PersonPreferences, receiver: string, exclusions: Set<string>) {
  return giver.name !== receiver &&
    !(giver.monitaAvoids ?? []).includes(receiver) &&
    !exclusions.has(`${giver.name}→${receiver}`);
}

export function hasCompleteMatching(
  givers: PersonPreferences[],
  receivers: string[],
  exclusions: Set<string>,
) {
  if (givers.length !== receivers.length) return false;
  const options = new Map(givers.map((giver) => [
    giver.name,
    receivers.filter((receiver) => allowed(giver, receiver, exclusions)),
  ]));
  if ([...options.values()].some((list) => !list.length)) return false;

  const receiverOwner = new Map<string, string>();
  const orderedGivers = [...givers].sort(
    (a, b) => options.get(a.name)!.length - options.get(b.name)!.length,
  );
  const assign = (giver: string, visited: Set<string>): boolean => {
    for (const receiver of options.get(giver) ?? []) {
      if (visited.has(receiver)) continue;
      visited.add(receiver);
      const owner = receiverOwner.get(receiver);
      if (!owner || assign(owner, visited)) {
        receiverOwner.set(receiver, giver);
        return true;
      }
    }
    return false;
  };
  return orderedGivers.every((giver) => assign(giver.name, new Set()));
}

// Keep existing draws until the remaining people can complete the draw again.
export function reconcileRoster(
  people: PersonPreferences[],
  previous: Record<string, string>,
  spun: string[],
  exclusions: [string, string][],
) {
  const names = new Set(people.map((person) => person.name));
  const map = Object.fromEntries(Object.entries(previous).filter(
    ([giver, receiver]) => names.has(giver) && names.has(receiver),
  ));
  const banned = new Set(exclusions.map(([from, to]) => `${from}→${to}`));
  const canFinish = () => {
    const taken = new Set(Object.values(map));
    return hasCompleteMatching(
      people.filter((person) => !map[person.name]),
      people.map((person) => person.name).filter((name) => !taken.has(name)),
      banned,
    );
  };
  const candidates = Object.keys(map).sort((a, b) => Number(spun.includes(a)) - Number(spun.includes(b)));
  if (!canFinish()) {
    // A single released pair normally accommodates an added person or a removed cycle.
    const single = candidates.find((giver) => {
      const receiver = map[giver];
      delete map[giver];
      const possible = canFinish();
      map[giver] = receiver;
      return possible;
    });
    if (single) delete map[single];
    else for (const giver of candidates) {
      delete map[giver];
      if (canFinish()) break;
    }
  }
  return {
    map,
    spun: spun.filter((name) => !!map[name]),
    reset: Object.keys(previous).filter((name) => names.has(name) && !map[name]),
  };
}

export function getWheelOptions(
  giver: PersonPreferences,
  people: PersonPreferences[],
  map: Record<string, string>,
  exclusions: [string, string][],
): WheelOption[] {
  const unavailable = new Set(Object.values(map));
  const exclusionSet = new Set(exclusions.map(([from, to]) => `${from}→${to}`));
  const candidates = people.filter(
    (person) =>
      !unavailable.has(person.name) &&
      allowed(giver, person.name, exclusionSet),
  );
  const remainingGivers = people.filter(
    (person) => person.name !== giver.name && !map[person.name],
  );

  return candidates
    .filter((candidate) => {
      const remainingReceivers = people
        .map((person) => person.name)
        .filter((name) => !unavailable.has(name) && name !== candidate.name);
      return hasCompleteMatching(remainingGivers, remainingReceivers, exclusionSet);
    })
    .map((candidate) => {
      const liked = (giver.monitaWants ?? []).includes(candidate.name);
      const oppositeGender =
        PARTICIPANT_GENDERS[giver.name] &&
        PARTICIPANT_GENDERS[candidate.name] &&
        PARTICIPANT_GENDERS[giver.name] !== PARTICIPANT_GENDERS[candidate.name];
      return {
        name: candidate.name,
        liked,
        weight: (liked ? 3 : 1) * (oppositeGender ? 1.5 : 1),
      };
    });
}

export function chooseWheelOption(options: WheelOption[]) {
  const totalWeight = options.reduce((total, option) => total + option.weight, 0);
  let ticket = Math.random() * totalWeight;
  return options.find((option) => (ticket -= option.weight) < 0) ?? options[options.length - 1];
}
