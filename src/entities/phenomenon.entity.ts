import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'phenomenon' })
export class Phenomenon {
  // phid1
  @Column({ nullable: false, unique: true })
  phid1: string;

  // phid2
  @PrimaryColumn()
  phid2: number;

  // description
  @Column({ nullable: false })
  description: string;

  // description_farsi
  @Column({ nullable: false })
  description_farsi: string;

  // icon
  @Column({ nullable: false })
  icon: string;
}
