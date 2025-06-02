import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'phenomenons' })
export class Phenomenons {
  // id primary key
  @PrimaryColumn()
  id: number;

  // phid1
  @Column({ nullable: false, unique: true })
  phid1: string;

  // phid2
  @Column({ nullable: false, unique: true })
  phid2: string;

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
