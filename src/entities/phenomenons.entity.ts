import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'phenomenons', synchronize: false })
export class Phenomenons {
  // id primary key
  @PrimaryColumn()
  id: number;

  // phid1
  @Column({ nullable: false })
  phid1: string;

  // phid2
  @Column({ nullable: false })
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
