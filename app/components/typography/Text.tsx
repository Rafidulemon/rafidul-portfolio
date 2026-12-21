type Props = {
    text: string;
    /** Render as a heading (e.g. "h2") instead of a span, for real document structure. */
    as?: "span" | "h2" | "h3" | "p";
    isTitleVisible?: boolean;
    className?: string;
    isPoppins?: boolean;
    isCode?: boolean;
    isBold?: boolean;
    dataCy?: string;
    isRequired?: boolean;
    onClick?: () => void;
  };
  
  export const Text = (props: Props) => {
    const {
      text,
      as: Tag = "span",
      isTitleVisible = false,
      className,
      isPoppins = false,
      isCode = false,
      isBold = false,
      dataCy,
      isRequired = false,
      onClick,
    } = props;
    return (
      <Tag
        className={`whitespace-normal  ${className} ${
            isPoppins ? "font-poppins" : isCode ? "font-fira_code" : "font-mplus_1p"
          } ${
          isBold && "font-bold"
        }`}
        title={isTitleVisible ? text : undefined}
        data-cy={dataCy}
        onClick={onClick}
      >
        {text}
        {isRequired && (
          <Text
            text="*"
            isBold
            className="pl-2 text-cast md:text-[14px] lg:text-[18px] xl:text-[22px]"
          />
        )}
      </Tag>
    );
  };
  