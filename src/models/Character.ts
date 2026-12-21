import {
    type AssetAliasIdType,
    type CharacterInterface,
    CharacterStoredClass,
} from "@drincs/pixi-vn";

export default class Character extends CharacterStoredClass implements CharacterInterface {
    /**
     * @param id The id of the character.
     * @param props The properties of the character.
     */
    constructor(
        id: string | { id: string; emotion: string },
        props: Partial<Omit<CharacterInterface, "id">>,
    ) {
        super(typeof id === "string" ? id : id.id, typeof id === "string" ? "" : id.emotion);
        this.defaultName = props.name;
        this.defaultSurname = props.surname;
        this.defaultAge = props.age;
        this.icon = props.icon;
        this.color = props.color;
    }
    private defaultName?: string;
    get name(): string {
        return this.getStorageProperty<string>("name") || this.defaultName || this.id;
    }
    set name(value: string | undefined) {
        this.setStorageProperty("name", value);
    }
    private defaultSurname?: string;
    get surname(): string | undefined {
        return this.getStorageProperty<string>("surname") || this.defaultSurname;
    }
    set surname(value: string | undefined) {
        this.setStorageProperty("surname", value);
    }
    private defaultAge?: number | undefined;
    get age(): number | undefined {
        return this.getStorageProperty<number>("age") || this.defaultAge;
    }
    set age(value: number | undefined) {
        this.setStorageProperty("age", value);
    }
    readonly icon?: AssetAliasIdType;
    readonly color?: string | undefined;
}
