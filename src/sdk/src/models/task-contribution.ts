import { BaseNFTModel } from "./baseNFTModel";

export class TaskContribution {
  taskId: string;
  uri: string;
  role: number;
  startDate: number;
  endDate: number;
  points: number;
  quantity: number;

  static mapToArray(
    contributions: TaskContribution
  ): [string, string, number, number, number, number, number] {
    return [
      contributions.taskId,
      contributions.uri,
      contributions.role,
      contributions.startDate,
      contributions.endDate,
      contributions.points,
      contributions.quantity,
    ];
  }

  static mapFromTuple(
    tuple: [string, string, number, number, number, number, number]
  ): TaskContribution {
    return {
      taskId: tuple[0],
      uri: tuple[1],
      role: Number(tuple[2]),
      startDate: Number(tuple[3]),
      endDate: Number(tuple[4]),
      points: Number(tuple[5]),
      quantity: Number(tuple[6]),
    };
  }
}

export class TaskContributionProperties extends TaskContribution {
  id?: string;
  constructor(data: TaskContributionProperties) {
    super();
    this.id = data.id;
    this.taskId = data.taskId;
    this.uri = data.uri;
    this.role = data.role;
    this.startDate = data.startDate;
    this.endDate = data.endDate;
    this.points = data.points;
    this.quantity = data.quantity;
  }
}

export class TaskContributionNFT<
  T = TaskContributionProperties
> extends BaseNFTModel<T> {
  static updateTaskContributionNFT(
    updatedUser: TaskContributionNFT
  ): Partial<TaskContributionNFT> {
    const taskContribution = new TaskContributionNFT(updatedUser);
    return {
      name: taskContribution.name,
      description: taskContribution.description,
      image: "",
      properties: {
        taskId: taskContribution.properties.taskId,
        uri: taskContribution.properties.uri,
        role: taskContribution.properties.role,
        startDate: taskContribution.properties.startDate,
        endDate: taskContribution.properties.endDate,
        points: taskContribution.properties.points,
        quantity: taskContribution.properties.quantity
      }
    } as Partial<TaskContributionNFT>;
  }

  constructor(data: TaskContributionNFT<T> = {} as TaskContributionNFT<T>) {
    super(data);
    this.properties = new TaskContributionProperties(
      data.properties as TaskContributionProperties
    ) as T;
  }
}
